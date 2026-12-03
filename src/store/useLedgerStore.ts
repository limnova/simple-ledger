import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Budgets, LedgerPersistedState, LedgerRecord } from '../types/ledger';

export const STORAGE_KEY = 'jz-proto-v1';

interface LedgerActions {
  addRecord: (record: Omit<LedgerRecord, 'id' | 'ts'>) => LedgerRecord;
  updateRecord: (id: string, patch: Partial<Omit<LedgerRecord, 'id'>>) => void;
  deleteRecord: (id: string) => LedgerRecord | undefined;
  restoreRecord: (record: LedgerRecord) => void;
  setTotalBudget: (cents: number) => void;
  setCategoryBudget: (catKey: string, cents: number) => void;
  togglePrivacy: () => void;
  clearAll: () => void;
}

export type LedgerStore = LedgerPersistedState & LedgerActions;

const initialBudgets: Budgets = {
  total: 0,
  cats: {},
};

export const useLedgerStore = create<LedgerStore>()(
  persist(
    (set, get) => ({
      records: [],
      budgets: initialBudgets,
      privacy: false,

      addRecord: input => {
        const record: LedgerRecord = {
          ...input,
          id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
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
        const target = get().records.find(r => r.id === id);
        if (!target) {
          return undefined;
        }
        set(state => ({
          records: state.records.filter(item => item.id !== id),
        }));
        return target;
      },

      restoreRecord: record =>
        set(state => ({
          records: [record, ...state.records],
        })),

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

      clearAll: () =>
        set({
          records: [],
          budgets: { total: 0, cats: {} },
        }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        records: state.records,
        budgets: state.budgets,
        privacy: state.privacy,
      }),
    },
  ),
);
