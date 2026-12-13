import { buildNoteSuggestions } from '../src/components/sheets/record/useRecordForm';
import { computeBudgetStats } from '../src/screens/budget/useBudgetStats';
import { computeMeStats } from '../src/screens/me/useMeStats';
import { computeRecordsList } from '../src/screens/records/useRecordsList';
import { emptyCustomCategories } from '../src/store/useLedgerStore';
import { useUiStore } from '../src/store/useUiStore';
import type { LedgerRecord } from '../src/types/ledger';

const RECORDS: LedgerRecord[] = [
  {
    id: '1',
    type: 'expense',
    cat: 'food',
    amount: 2500,
    date: '2026-12-07',
    note: '瑞幸拿铁',
    ts: 100,
  },
  {
    id: '2',
    type: 'expense',
    cat: 'food',
    amount: 2500,
    date: '2026-11-15',
    note: '瑞幸拿铁',
    ts: 200,
  },
  {
    id: '3',
    type: 'expense',
    cat: 'food',
    amount: 3800,
    date: '2025-10-03',
    note: '瑞幸生椰',
    ts: 300,
  },
  {
    id: '4',
    type: 'income',
    cat: 'salary',
    amount: 100000,
    date: '2026-12-01',
    note: '月薪',
    ts: 400,
  },
];

describe('stats and search helpers', () => {
  test('keeps the exact dates of a report or calendar drill-down', () => {
    const options = {
      records: [...RECORDS, { ...RECORDS[0], id: '5', date: '2026-11-30' }],
      month: { y: 2026, m: 12 },
      curMo: { y: 2026, m: 12 },
      today: '2026-12-07',
      typeFilter: 'all',
      catFilter: null,
      search: '',
      searchScope: 'month',
      sort: 'time',
    } as const;
    const week = computeRecordsList({
      ...options,
      range: { start: '2026-11-30', end: '2026-12-06', label: '跨月周报' },
    });
    expect(week).toMatchObject({
      matchedCount: 2,
      matchedOut: 2500,
      matchedIn: 100000,
    });
    const day = computeRecordsList({
      ...options,
      range: { start: '2026-12-01', end: '2026-12-01', label: '2026-12-01' },
    });
    expect(day).toMatchObject({
      matchedCount: 1,
      matchedOut: 0,
      matchedIn: 100000,
    });
  });

  test('clears incompatible categories and restores month navigation', () => {
    const ui = useUiStore.getState();
    ui.drillToRecords(
      'expense',
      'food',
      { y: 2026, m: 12 },
      {
        start: '2026-01-01',
        end: '2026-12-31',
        label: '2026年',
      },
    );
    ui.setRecordsTypeFilter('expense');
    expect(useUiStore.getState().recordsCatFilter).toBe('food');
    ui.setRecordsTypeFilter('income');
    expect(useUiStore.getState().recordsCatFilter).toBeNull();
    ui.setRecordsSearchScope('all');
    expect(useUiStore.getState().recordsRange).toBeNull();
    ui.drillToRecords('all', null, ui.recordsMonth);
    expect(useUiStore.getState().recordsSearchScope).toBe('month');
  });

  test('opens the suggested category only once', () => {
    const ui = useUiStore.getState();
    const preset = { type: 'income', cat: 'salary' } as const;
    ui.openRecordSheet(null, false, preset);
    expect(useUiStore.getState().recordSheet.preset).toEqual(preset);
    ui.closeRecordSheet();
    ui.openRecordSheet();
    expect(useUiStore.getState().recordSheet.preset).toBeUndefined();
    ui.closeRecordSheet();
  });

  test('distinguishes a fully spent budget from overspending', () => {
    const stats = computeBudgetStats({
      records: RECORDS,
      budgets: { total: 2500, cats: {} },
      customCategories: emptyCustomCategories(),
      curMo: { y: 2026, m: 12 },
      todayDayOfMonth: 7,
    });
    expect(stats.verdictText).toContain('已用完');
    expect(stats.remain).toBe(0);
    expect(stats.verdictText).not.toContain('超支');
  });

  test('ranks note suggestions by frequency then recency and filters by query', () => {
    const all = buildNoteSuggestions(RECORDS, 'expense', 'food', '');
    expect(all[0]).toBe('瑞幸拿铁');
    expect(all[1]).toBe('瑞幸生椰');

    const filtered = buildNoteSuggestions(RECORDS, 'expense', 'food', '生椰');
    expect(filtered).toEqual(['瑞幸生椰']);
  });

  test('supports month-scoped vs cross-month global search with cross-year headers', () => {
    const monthOnly = computeRecordsList({
      records: RECORDS,
      month: { y: 2026, m: 12 },
      curMo: { y: 2026, m: 12 },
      today: '2026-12-07',
      typeFilter: 'all',
      catFilter: null,
      search: '瑞幸',
      searchScope: 'month',
      sort: 'time',
    });
    expect(monthOnly.matchedCount).toBe(1);
    expect(monthOnly.matchedOut).toBe(2500);

    const global = computeRecordsList({
      records: RECORDS,
      month: { y: 2026, m: 12 },
      curMo: { y: 2026, m: 12 },
      today: '2026-12-07',
      typeFilter: 'all',
      catFilter: null,
      search: '瑞幸',
      searchScope: 'all',
      sort: 'time',
    });
    expect(global.matchedCount).toBe(3);
    expect(global.matchedOut).toBe(8800);
    const crossYearHeader = global.rows.find(
      r => r.kind === 'header' && r.key === 'h-2025-10-03',
    );
    expect(
      crossYearHeader?.kind === 'header' &&
        crossYearHeader.title.startsWith('2025年'),
    ).toBe(true);
  });

  test('computes budget pace verdict and category allocation', () => {
    const stats = computeBudgetStats({
      records: RECORDS,
      budgets: { total: 2000, cats: { food: 1500 } },
      customCategories: emptyCustomCategories(),
      curMo: { y: 2026, m: 12 },
      todayDayOfMonth: 7,
    });
    expect(stats.spent).toBe(2500);
    expect(stats.pct).toBeGreaterThanOrEqual(1);
    expect(stats.verdictText).toContain('超支');
    expect(stats.sortedCats[0].key).toBe('food');
  });

  test('computes MeScreen stats and 12-week heatmap grid', () => {
    const stats = computeMeStats(RECORDS, '2026-12-07');
    expect(stats.daysCount).toBe(4);
    expect(stats.monthsCount).toBe(3);
    expect(stats.totalOut).toBe(8800);
    expect(stats.heatmapCols).toHaveLength(12);
    expect(stats.heatmapCols[0]).toHaveLength(7);
  });
});
