import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CategoryMeta } from '../theme/tokens';
import type {
  Budgets,
  CustomCategories,
  DayOverride,
  DayOverrides,
  LedgerPersistedState,
  LedgerRecord,
  RecordType,
  RecurringRule,
} from '../types/ledger';
import { addDaysStr, compareRecordsByDateDesc, todayStr } from '../utils/ledger';
import { computeDueRecurringRecords } from '../utils/recurring';

export const STORAGE_KEY = 'jz-proto-v1';
export const STORAGE_VERSION = 1;

export type BackupImportMode = 'replace' | 'merge';

interface LedgerActions {
  addRecord: (record: Omit<LedgerRecord, 'id' | 'ts'>) => LedgerRecord;
  updateRecord: (id: string, patch: Partial<Omit<LedgerRecord, 'id'>>) => void;
  deleteRecord: (id: string) => { record: LedgerRecord; index: number } | undefined;
  restoreRecord: (record: LedgerRecord, index?: number) => void;
  addCategory: (
    type: RecordType,
    input: Pick<CategoryMeta, 'name' | 'icon' | 'color' | 'fill'>,
  ) => CategoryMeta;
  updateCategory: (
    type: RecordType,
    key: string,
    patch: Partial<Pick<CategoryMeta, 'name' | 'icon' | 'color' | 'fill'>>,
  ) => void;
  moveCategory: (type: RecordType, key: string, direction: 'prev' | 'next') => void;
  deleteCategory: (type: RecordType, key: string, migrateToCatKey?: string) => void;
  setTotalBudget: (cents: number) => void;
  setCategoryBudget: (catKey: string, cents: number) => void;
  setDayOverride: (date: string, override: DayOverride | null) => void;
  addRecurringRule: (
    input: Omit<RecurringRule, 'id' | 'ts' | 'lastGeneratedDate'>,
  ) => RecurringRule;
  updateRecurringRule: (
    id: string,
    patch: Partial<Omit<RecurringRule, 'id' | 'ts'>>,
  ) => void;
  toggleRecurringRule: (id: string, today?: string) => void;
  deleteRecurringRule: (id: string) => void;
  syncRecurringRecords: (today?: string) => number;
  togglePrivacy: () => void;
  importBackup: (
    data: LedgerPersistedState,
    mode: BackupImportMode,
  ) => { addedRecords: number; totalRecords: number };
  setHasHydrated: (hydrated: boolean) => void;
}

export interface LedgerStore extends LedgerPersistedState, LedgerActions {
  dayOverrides: DayOverrides;
  recurringRules: RecurringRule[];
  hasHydrated: boolean;
}

export function emptyBudgets(): Budgets {
  return {
    total: 0,
    cats: {},
  };
}

export function emptyCustomCategories(): CustomCategories {
  return {
    expense: [],
    income: [],
  };
}

function sanitizeDayOverrides(raw: unknown): DayOverrides {
  if (!raw || typeof raw !== 'object') {
    return {};
  }
  const result: DayOverrides = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (v === 'workday' || v === 'rest') {
      result[k] = v;
    }
  }
  return result;
}

function sanitizeRecurringRules(raw: unknown): RecurringRule[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const result: RecurringRule[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') {
      continue;
    }
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.id !== 'string' ||
      !obj.id.trim() ||
      (obj.type !== 'expense' && obj.type !== 'income') ||
      typeof obj.cat !== 'string' ||
      !obj.cat.trim() ||
      typeof obj.amount !== 'number' ||
      !Number.isFinite(obj.amount) ||
      obj.amount <= 0 ||
      typeof obj.startDate !== 'string' ||
      (obj.frequency !== 'daily' &&
        obj.frequency !== 'workdays' &&
        obj.frequency !== 'restdays' &&
        obj.frequency !== 'weekly' &&
        obj.frequency !== 'monthly')
    ) {
      continue;
    }
    result.push({
      id: obj.id.trim(),
      type: obj.type,
      cat: obj.cat.trim(),
      amount: Math.round(obj.amount),
      note: typeof obj.note === 'string' ? obj.note : '',
      frequency: obj.frequency,
      weekdays: Array.isArray(obj.weekdays)
        ? obj.weekdays.filter(
            (w): w is number => typeof w === 'number' && w >= 0 && w <= 6,
          )
        : undefined,
      dayOfMonth:
        typeof obj.dayOfMonth === 'number' &&
        obj.dayOfMonth >= 1 &&
        obj.dayOfMonth <= 31
          ? Math.round(obj.dayOfMonth)
          : undefined,
      startDate: obj.startDate,
      enabled: obj.enabled !== false,
      lastGeneratedDate:
        typeof obj.lastGeneratedDate === 'string'
          ? obj.lastGeneratedDate
          : undefined,
      ts: typeof obj.ts === 'number' ? obj.ts : Date.now(),
    });
  }
  return result;
}

export function migratePersistedState(
  persisted: unknown,
  _version: number,
): LedgerPersistedState {
  const raw = (persisted && typeof persisted === 'object' ? persisted : {}) as Partial<
    LedgerPersistedState
  >;
  const rawBudgets = raw.budgets;
  const rawCustom = raw.customCategories;

  return {
    records: Array.isArray(raw.records) ? raw.records : [],
    budgets: {
      total: typeof rawBudgets?.total === 'number' ? Math.max(0, Math.round(rawBudgets.total)) : 0,
      cats:
        rawBudgets?.cats && typeof rawBudgets.cats === 'object'
          ? { ...rawBudgets.cats }
          : {},
    },
    privacy: Boolean(raw.privacy),
    customCategories: {
      expense: Array.isArray(rawCustom?.expense) ? rawCustom.expense : [],
      income: Array.isArray(rawCustom?.income) ? rawCustom.income : [],
    },
    dayOverrides: sanitizeDayOverrides(raw.dayOverrides),
    recurringRules: sanitizeRecurringRules(raw.recurringRules),
  };
}

function mergeCategories(
  existing: CategoryMeta[],
  incoming: CategoryMeta[],
): CategoryMeta[] {
  const seen = new Set(existing.map(c => c.key));
  const merged = [...existing];
  for (let i = 0; i < incoming.length; i++) {
    const item = incoming[i];
    if (!seen.has(item.key)) {
      seen.add(item.key);
      merged.push(item);
    }
  }
  return merged;
}

export const useLedgerStore = create<LedgerStore>()(
  persist(
    (set, get) => ({
      records: [],
      budgets: emptyBudgets(),
      privacy: false,
      customCategories: emptyCustomCategories(),
      dayOverrides: {},
      recurringRules: [],
      hasHydrated: false,

      setHasHydrated: hydrated => set({ hasHydrated: hydrated }),

      addRecord: input => {
        const record: LedgerRecord = {
          ...input,
          id: `r${Date.now()}${Math.floor(Math.random() * 1e4)}`,
          ts: Date.now(),
        };
        set(state => ({ records: [record, ...state.records] }));
        return record;
      },

      updateRecord: (id, patch) =>
        set(state => ({
          records: state.records.map(item =>
            item.id === id ? { ...item, ...patch, ts: Date.now() } : item,
          ),
        })),

      deleteRecord: id => {
        const current = get().records;
        const index = current.findIndex(r => r.id === id);
        if (index < 0) {
          return undefined;
        }
        const record = current[index];
        set({
          records: [...current.slice(0, index), ...current.slice(index + 1)],
        });
        return { record, index };
      },

      restoreRecord: (record, index) =>
        set(state => {
          if (state.records.some(r => r.id === record.id)) {
            return state;
          }
          const next = [...state.records];
          const insertAt =
            typeof index === 'number' ? Math.min(Math.max(index, 0), next.length) : 0;
          next.splice(insertAt, 0, record);
          return { records: next };
        }),

      addCategory: (type, input) => {
        const created: CategoryMeta = {
          key: `custom-${type}-${Date.now()}${Math.floor(Math.random() * 1e3)}`,
          name: input.name.trim(),
          icon: input.icon,
          color: input.color,
          fill: input.fill,
          isCustom: true,
        };
        set(state => {
          const prev = state.customCategories ?? emptyCustomCategories();
          const list = prev[type] ?? [];
          return {
            customCategories: {
              ...prev,
              [type]: [...list, created],
            },
          };
        });
        return created;
      },

      updateCategory: (type, key, patch) =>
        set(state => {
          const prev = state.customCategories ?? emptyCustomCategories();
          const list = prev[type] ?? [];
          const nextList = list.map(item =>
            item.key === key
              ? {
                  ...item,
                  ...patch,
                  name: patch.name !== undefined ? patch.name.trim() : item.name,
                }
              : item,
          );
          return {
            customCategories: {
              ...prev,
              [type]: nextList,
            },
          };
        }),

      moveCategory: (type, key, direction) =>
        set(state => {
          const prev = state.customCategories ?? emptyCustomCategories();
          const list = [...(prev[type] ?? [])];
          const idx = list.findIndex(item => item.key === key);
          if (idx < 0) {
            return state;
          }
          const targetIdx = direction === 'prev' ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= list.length) {
            return state;
          }
          const [moved] = list.splice(idx, 1);
          list.splice(targetIdx, 0, moved);
          return {
            customCategories: {
              ...prev,
              [type]: list,
            },
          };
        }),

      deleteCategory: (type, key, migrateToCatKey) =>
        set(state => {
          const prev = state.customCategories ?? emptyCustomCategories();
          const list = prev[type] ?? [];
          const nextList = list.filter(c => c.key !== key);
          const nextBudgetsCats = { ...state.budgets.cats };
          if (type === 'expense') {
            delete nextBudgetsCats[key];
          }
          const nextRecords =
            migrateToCatKey && migrateToCatKey !== key
              ? state.records.map(r =>
                  r.type === type && r.cat === key
                    ? { ...r, cat: migrateToCatKey }
                    : r,
                )
              : state.records;
          const nextRules =
            migrateToCatKey && migrateToCatKey !== key
              ? state.recurringRules.map(rule =>
                  rule.type === type && rule.cat === key
                    ? { ...rule, cat: migrateToCatKey }
                    : rule,
                )
              : state.recurringRules;
          return {
            records: nextRecords,
            recurringRules: nextRules,
            customCategories: {
              ...prev,
              [type]: nextList,
            },
            budgets: {
              ...state.budgets,
              cats: nextBudgetsCats,
            },
          };
        }),

      setTotalBudget: cents =>
        set(state => ({
          budgets: { ...state.budgets, total: Math.max(0, Math.round(cents)) },
        })),

      setCategoryBudget: (catKey, cents) =>
        set(state => {
          const nextCats = { ...state.budgets.cats };
          const normalized = Math.max(0, Math.round(cents));
          if (normalized === 0) {
            delete nextCats[catKey];
          } else {
            nextCats[catKey] = normalized;
          }
          return { budgets: { ...state.budgets, cats: nextCats } };
        }),

      setDayOverride: (date, override) =>
        set(state => {
          const next = { ...state.dayOverrides };
          if (override === null) {
            delete next[date];
          } else {
            next[date] = override;
          }
          return { dayOverrides: next };
        }),

      addRecurringRule: input => {
        const created: RecurringRule = {
          ...input,
          id: `rr${Date.now()}${Math.floor(Math.random() * 1e3)}`,
          amount: Math.max(1, Math.round(input.amount)),
          note: input.note.trim(),
          ts: Date.now(),
        };
        set(state => ({
          recurringRules: [created, ...state.recurringRules],
        }));
        return created;
      },

      updateRecurringRule: (id, patch) =>
        set(state => ({
          recurringRules: state.recurringRules.map(rule =>
            rule.id === id
              ? {
                  ...rule,
                  ...patch,
                  amount:
                    patch.amount !== undefined
                      ? Math.max(1, Math.round(patch.amount))
                      : rule.amount,
                  note:
                    patch.note !== undefined ? patch.note.trim() : rule.note,
                  ts: Date.now(),
                }
              : rule,
          ),
        })),

      toggleRecurringRule: (id, today = todayStr()) =>
        set(state => ({
          recurringRules: state.recurringRules.map(rule => {
            if (rule.id !== id) {
              return rule;
            }
            const nextEnabled = !rule.enabled;
            return {
              ...rule,
              enabled: nextEnabled,
              // 重新启用时从今天起生效，避免补记暂停期间的历史账单
              lastGeneratedDate: nextEnabled
                ? rule.lastGeneratedDate && rule.lastGeneratedDate >= today
                  ? rule.lastGeneratedDate
                  : addDaysStr(today, -1)
                : rule.lastGeneratedDate,
              ts: Date.now(),
            };
          }),
        })),

      deleteRecurringRule: id =>
        set(state => ({
          recurringRules: state.recurringRules.filter(rule => rule.id !== id),
        })),

      syncRecurringRecords: (today = todayStr()) => {
        const state = get();
        const { newRecords, updatedRules, changed } = computeDueRecurringRecords(
          state.recurringRules,
          today,
          state.dayOverrides,
          state.records,
        );
        if (!changed) {
          return 0;
        }
        set(prev => ({
          records:
            newRecords.length > 0
              ? [...newRecords, ...prev.records].sort(compareRecordsByDateDesc)
              : prev.records,
          recurringRules: updatedRules,
        }));
        return newRecords.length;
      },

      togglePrivacy: () => set(state => ({ privacy: !state.privacy })),

      importBackup: (data, mode) => {
        if (mode === 'replace') {
          set({
            records: [...data.records],
            budgets: {
              total: data.budgets.total,
              cats: { ...data.budgets.cats },
            },
            privacy: data.privacy,
            customCategories: {
              expense: [...data.customCategories.expense],
              income: [...data.customCategories.income],
            },
            dayOverrides: sanitizeDayOverrides(data.dayOverrides),
            recurringRules: sanitizeRecurringRules(data.recurringRules),
          });
          return {
            addedRecords: data.records.length,
            totalRecords: data.records.length,
          };
        }

        const current = get();
        const existingIds = new Set(current.records.map(r => r.id));
        const newRecords = data.records.filter(r => !existingIds.has(r.id));
        const mergedRecords = [...newRecords, ...current.records].sort(
          compareRecordsByDateDesc,
        );
        const mergedCats: Record<string, number> = {
          ...data.budgets.cats,
          ...current.budgets.cats,
        };
        const mergedTotal =
          current.budgets.total > 0 ? current.budgets.total : data.budgets.total;
        const incomingRules = sanitizeRecurringRules(data.recurringRules);
        const existingRuleIds = new Set(current.recurringRules.map(r => r.id));
        const mergedRules = [
          ...current.recurringRules,
          ...incomingRules.filter(r => !existingRuleIds.has(r.id)),
        ];

        set({
          records: mergedRecords,
          budgets: {
            total: mergedTotal,
            cats: mergedCats,
          },
          customCategories: {
            expense: mergeCategories(
              current.customCategories.expense,
              data.customCategories.expense,
            ),
            income: mergeCategories(
              current.customCategories.income,
              data.customCategories.income,
            ),
          },
          dayOverrides: {
            ...sanitizeDayOverrides(data.dayOverrides),
            ...current.dayOverrides,
          },
          recurringRules: mergedRules,
        });
        return {
          addedRecords: newRecords.length,
          totalRecords: mergedRecords.length,
        };
      },
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => AsyncStorage),
      migrate: migratePersistedState,
      partialize: state => ({
        records: state.records,
        budgets: state.budgets,
        privacy: state.privacy,
        customCategories: state.customCategories,
        dayOverrides: state.dayOverrides,
        recurringRules: state.recurringRules,
      }),
      onRehydrateStorage: () => state => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
