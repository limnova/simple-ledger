import {
  emptyBudgets,
  emptyCustomCategories,
  migratePersistedState,
  useLedgerStore,
} from '../src/store/useLedgerStore';

beforeEach(() => {
  useLedgerStore.setState({
    records: [],
    budgets: emptyBudgets(),
    privacy: false,
    customCategories: emptyCustomCategories(),
    hasHydrated: true,
  });
});

describe('useLedgerStore', () => {
  test('supports add, update, delete, and restore at original index', () => {
    const store = useLedgerStore.getState();
    const r1 = store.addRecord({
      type: 'expense',
      cat: 'food',
      amount: 1500,
      date: '2026-12-01',
      note: '早饭',
    });
    const r2 = store.addRecord({
      type: 'expense',
      cat: 'transport',
      amount: 600,
      date: '2026-12-02',
      note: '地铁',
    });

    store.updateRecord(r1.id, { amount: 2000, note: '早午饭' });
    expect(useLedgerStore.getState().records.find(r => r.id === r1.id)?.amount).toBe(
      2000,
    );

    const removed = store.deleteRecord(r2.id);
    expect(removed?.index).toBe(0);
    expect(useLedgerStore.getState().records).toHaveLength(1);

    store.restoreRecord(removed!.record, removed!.index);
    expect(useLedgerStore.getState().records[0].id).toBe(r2.id);
    // 重复恢复不产生重复项
    store.restoreRecord(removed!.record, 0);
    expect(useLedgerStore.getState().records).toHaveLength(2);
  });

  test('supports custom category edit, reorder, and delete with bill migration', () => {
    const store = useLedgerStore.getState();
    const c1 = store.addCategory('expense', {
      name: '宠物',
      icon: 'gift',
      color: '#e2653a',
      fill: '#ffd9c4',
    });
    const c2 = store.addCategory('expense', {
      name: '咖啡',
      icon: 'food',
      color: '#16a394',
      fill: '#d1f2ec',
    });

    store.updateCategory('expense', c1.key, { name: '猫猫' });
    expect(useLedgerStore.getState().customCategories.expense[0].name).toBe('猫猫');

    store.moveCategory('expense', c2.key, 'prev');
    expect(useLedgerStore.getState().customCategories.expense[0].key).toBe(c2.key);

    store.setCategoryBudget(c1.key, 50000);
    const rec = store.addRecord({
      type: 'expense',
      cat: c1.key,
      amount: 4500,
      date: '2026-12-03',
      note: '罐头',
    });

    store.deleteCategory('expense', c1.key, 'food');
    const next = useLedgerStore.getState();
    expect(next.customCategories.expense.some(c => c.key === c1.key)).toBe(false);
    expect(next.budgets.cats[c1.key]).toBeUndefined();
    expect(next.records.find(r => r.id === rec.id)?.cat).toBe('food');
  });

  test('supports backup import in both merge and replace modes', () => {
    const store = useLedgerStore.getState();
    const existing = store.addRecord({
      type: 'expense',
      cat: 'food',
      amount: 1200,
      date: '2026-12-01',
      note: '已有',
    });

    const mergeRes = store.importBackup(
      {
        records: [
          existing,
          {
            id: 'backup-1',
            type: 'income',
            cat: 'salary',
            amount: 500000,
            date: '2026-12-05',
            note: '工资',
            ts: 1700000999,
          },
        ],
        budgets: { total: 200000, cats: { food: 60000 } },
        privacy: false,
        customCategories: emptyCustomCategories(),
      },
      'merge',
    );

    expect(mergeRes.addedRecords).toBe(1);
    expect(useLedgerStore.getState().records).toHaveLength(2);
    expect(useLedgerStore.getState().budgets.total).toBe(200000);

    const replaceRes = store.importBackup(
      {
        records: [
          {
            id: 'only-one',
            type: 'expense',
            cat: 'food',
            amount: 999,
            date: '2026-12-06',
            note: '覆盖',
            ts: 1700001000,
          },
        ],
        budgets: { total: 100000, cats: {} },
        privacy: true,
        customCategories: emptyCustomCategories(),
      },
      'replace',
    );
    expect(replaceRes.totalRecords).toBe(1);
    expect(useLedgerStore.getState().records[0].id).toBe('only-one');
    expect(useLedgerStore.getState().privacy).toBe(true);
  });

  test('migrates incomplete persisted state safely', () => {
    const migrated = migratePersistedState({ records: [], privacy: 1 }, 0);
    expect(migrated.budgets).toEqual({ total: 0, cats: {} });
    expect(migrated.customCategories).toEqual({ expense: [], income: [] });
    expect(migrated.privacy).toBe(true);
  });
});
