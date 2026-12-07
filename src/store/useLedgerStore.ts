import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CategoryMeta } from '../theme/tokens';
import type {
  Budgets,
  CustomCategories,
  LedgerPersistedState,
  LedgerRecord,
  RecordType,
} from '../types/ledger';
import { DEFAULT_SEED_BUDGETS, generateSeedRecords } from '../utils/seed';

export const STORAGE_KEY = 'jz-proto-v1';

interface LedgerActions {
  addRecord: (record: Omit<LedgerRecord, 'id' | 'ts'>) => LedgerRecord;
  updateRecord: (id: string, patch: Partial<Omit<LedgerRecord, 'id'>>) => void;
  deleteRecord: (id: string) => { record: LedgerRecord; index: number } | undefined;
  restoreRecord: (record: LedgerRecord, index?: number) => void;
  addCategory: (
    type: RecordType,
    input: Pick<CategoryMeta, 'name' | 'icon' | 'color' | 'fill'>,
  ) => CategoryMeta;
  deleteCategory: (type: RecordType, key: string) => void;
  setTotalBudget: (cents: number) => void;
  setCategoryBudget: (catKey: string, cents: number) => void;
  togglePrivacy: () => void;
  resetToSeed: () => void;
  clearAll: () => void;
}

export type LedgerStore = LedgerPersistedState & LedgerActions;

function cloneDefaultBudgets(): Budgets {
  return {
    total: DEFAULT_SEED_BUDGETS.total,
    cats: { ...DEFAULT_SEED_BUDGETS.cats },
  };
}

function emptyCustomCategories(): CustomCategories {
  return {
    expense: [],
    income: [],
  };
}

export const useLedgerStore = create<LedgerStore>()(
  persist(
    (set, get) => ({
      records: generateSeedRecords(),
      budgets: cloneDefaultBudgets(),
      privacy: false,
      customCategories: emptyCustomCategories(),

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

      deleteCategory: (type, key) =>
        set(state => {
          const prev = state.customCategories ?? emptyCustomCategories();
          const list = prev[type] ?? [];
          const nextList = list.filter(c => c.key !== key);
          const nextBudgetsCats = { ...state.budgets.cats };
          if (type === 'expense') {
            delete nextBudgetsCats[key];
          }
          return {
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

      togglePrivacy: () => set(state => ({ privacy: !state.privacy })),

      resetToSeed: () =>
        set({
          records: generateSeedRecords(),
          budgets: cloneDefaultBudgets(),
        }),

      clearAll: () =>
        set({
          records: [],
          budgets: { total: 0, cats: {} },
          customCategories: emptyCustomCategories(),
        }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        records: state.records,
        budgets: state.budgets,
        privacy: state.privacy,
        customCategories: state.customCategories,
      }),
    },
  ),
);
