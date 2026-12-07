import {
  BACKUP_FORMAT,
  buildBackupJson,
  buildCsvContent,
  parseBackupJson,
} from '../src/utils/exportData';
import type { LedgerPersistedState } from '../src/types/ledger';

const sampleState: LedgerPersistedState = {
  records: [
    {
      id: 'r1',
      type: 'expense',
      cat: 'food',
      amount: 3250,
      date: '2026-12-01',
      note: '牛肉面 "加蛋"',
      ts: 1700000001,
    },
    {
      id: 'r2',
      type: 'expense',
      cat: 'custom-expense-pet',
      amount: 8800,
      date: '2026-12-02',
      note: '猫粮',
      ts: 1700000002,
    },
  ],
  budgets: {
    total: 300000,
    cats: { food: 120000 },
  },
  privacy: true,
  customCategories: {
    expense: [
      {
        key: 'custom-expense-pet',
        name: '宠物',
        icon: 'gift',
        color: '#e2653a',
        fill: '#ffd9c4',
        isCustom: true,
      },
    ],
    income: [],
  },
};

describe('exportData', () => {
  test('builds CSV with UTF-8 BOM, escaped quotes, and custom category names', () => {
    const csv = buildCsvContent(
      sampleState.records,
      sampleState.customCategories,
    );
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('"2026-12-01","支出","餐饮","32.50","牛肉面 ""加蛋"""');
    expect(csv).toContain('"2026-12-02","支出","宠物","88.00","猫粮"');
  });

  test('round-trips JSON backup envelope cleanly', () => {
    const json = buildBackupJson(sampleState);
    const parsed = parseBackupJson(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.records).toHaveLength(2);
      expect(parsed.data.budgets.total).toBe(300000);
      expect(parsed.data.customCategories.expense[0].name).toBe('宠物');
      expect(parsed.data.privacy).toBe(true);
    }
  });

  test('rejects invalid JSON or malformed record entries', () => {
    expect(parseBackupJson('').ok).toBe(false);
    expect(parseBackupJson('{bad json').ok).toBe(false);
    expect(parseBackupJson('{"foo":"bar"}').ok).toBe(false);

    const invalidDate = JSON.stringify({
      format: BACKUP_FORMAT,
      version: 1,
      data: {
        records: [
          {
            id: 'x',
            type: 'expense',
            cat: 'food',
            amount: 100,
            date: '2026/12/01',
            note: '',
            ts: 1,
          },
        ],
      },
    });
    const res = parseBackupJson(invalidDate);
    expect(res.ok).toBe(false);
  });
});
