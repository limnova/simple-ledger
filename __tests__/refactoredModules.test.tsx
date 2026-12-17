import React from 'react';
import { AppState } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { computeLineChartLayout } from '../src/components/charts/lineChartLayout';
import { useTodayKey } from '../src/hooks/useTodayKey';
import { computeHomeStats } from '../src/screens/home/useHomeStats';
import {
  getDrillTargetMonth,
  stepReportPeriod,
} from '../src/screens/reports/reportPeriod';
import { computeReportData } from '../src/screens/reports/useReportData';
import type { LedgerRecord } from '../src/types/ledger';
import {
  compareRecordsByDateDesc,
  dayLabel,
  formatShortMonthDay,
  stepMonth,
} from '../src/utils/ledger';

const SAMPLE_RECORDS: LedgerRecord[] = [
  {
    id: 'r1',
    type: 'expense',
    cat: 'food',
    amount: 2500,
    date: '2026-12-07',
    note: '午餐',
    ts: 100,
  },
  {
    id: 'r2',
    type: 'expense',
    cat: 'food',
    amount: 1500,
    date: '2026-12-07',
    note: '咖啡',
    ts: 200,
  },
  {
    id: 'r3',
    type: 'expense',
    cat: 'transport',
    amount: 800,
    date: '2026-12-06',
    note: '地铁',
    ts: 150,
  },
  {
    id: 'r4',
    type: 'income',
    cat: 'salary',
    amount: 120000,
    date: '2026-12-01',
    note: '工资',
    ts: 50,
  },
  {
    id: 'r5',
    type: 'expense',
    cat: 'shopping',
    amount: 5000,
    date: '2026-11-28',
    note: '外套',
    ts: 90,
  },
];

describe('refactored pure modules & optimizations', () => {
  test('stepMonth wraps years and enforces maxMo cap', () => {
    expect(stepMonth({ y: 2026, m: 1 }, -1, { y: 2026, m: 12 })).toEqual({
      y: 2025,
      m: 12,
    });
    expect(stepMonth({ y: 2025, m: 12 }, 1, { y: 2026, m: 12 })).toEqual({
      y: 2026,
      m: 1,
    });
    expect(stepMonth({ y: 2026, m: 12 }, 1, { y: 2026, m: 12 })).toBeNull();
  });

  test('dayLabel and formatShortMonthDay format dates deterministically without clock drift', () => {
    expect(dayLabel('2026-12-07', '2026-12-07', '2026-12-06')).toContain('今天 · 12月7日');
    expect(dayLabel('2026-12-06', '2026-12-07', '2026-12-06')).toContain('昨天 · 12月6日');
    expect(dayLabel('2026-12-01', '2026-12-07', '2026-12-06')).toContain('12月1日');
    expect(formatShortMonthDay('2026-03-05')).toBe('3月5日');
  });

  test('compareRecordsByDateDesc orders by date desc then ts desc', () => {
    const sorted = [...SAMPLE_RECORDS].sort(compareRecordsByDateDesc);
    expect(sorted.map(r => r.id)).toEqual(['r2', 'r1', 'r3', 'r4', 'r5']);
  });

  test('computeHomeStats aggregates totals, trio, daily curve, top-3 recent, and ranks in a single pass', () => {
    const stats = computeHomeStats({
      records: SAMPLE_RECORDS,
      budgets: { total: 10000, cats: {} },
      curMo: { y: 2026, m: 12 },
      today: '2026-12-07',
    });

    expect(stats.out).toBe(4800);
    expect(stats.inc).toBe(120000);
    expect(stats.bal).toBe(115200);
    expect(stats.trio.todayOut).toBe(4000);
    expect(stats.trio.yearOut).toBe(9800);
    expect(stats.recent.map(item => item.record.id)).toEqual(['r2', 'r1', 'r3']);
    expect(stats.recent[0].dateLabel).toBe('今天');
    expect(stats.recent[2].dateLabel).toBe('12月6日');
    expect(stats.daily[6]).toBe(4000);
    expect(stats.daily[5]).toBe(800);
    expect(stats.outRank[0]).toMatchObject({
      val: 4000,
      count: 2,
    });
    expect(stats.outRank[0].cat.key).toBe('food');
  });

  test('computeReportData computes month totals, delta vs previous month, trend buckets, and donut slices', () => {
    const report = computeReportData({
      records: SAMPLE_RECORDS,
      mode: 'month',
      type: 'expense',
      weekStart: '2026-12-07',
      month: { y: 2026, m: 12 },
      year: 2026,
      today: '2026-12-07',
      curMo: { y: 2026, m: 12 },
    });

    expect(report.total).toBe(4800);
    expect(report.delta).toBe(-200); // 4800 - 5000 (Nov)
    expect(report.balance).toBe(115200);
    expect(report.trendValues[6]).toBe(4000);
    expect(report.trendInitIdx).toBe(6);
    expect(report.donutSlices).toHaveLength(2);
    expect(report.rankRows[0].cat.key).toBe('food');
  });

  test('stepReportPeriod and getDrillTargetMonth handle week/month/year boundaries', () => {
    expect(
      stepReportPeriod({
        mode: 'year',
        weekStart: '2026-12-07',
        month: { y: 2026, m: 12 },
        year: 2026,
        delta: 1,
        today: '2026-12-07',
        curMo: { y: 2026, m: 12 },
        curYear: 2026,
      }),
    ).toEqual({ ok: false, message: '还没到这一年哦' });

    expect(
      getDrillTargetMonth({
        mode: 'week',
        month: { y: 2026, m: 12 },
        year: 2026,
        periodEnd: '2027-01-03',
        curMo: { y: 2026, m: 12 },
        curYear: 2026,
      }),
    ).toEqual({ y: 2026, m: 12 });
  });

  test('computeLineChartLayout builds valid geometry and axis ticks', () => {
    const layout = computeLineChartLayout([0, 1000, 500, 2000], 320);
    expect(layout.maxVal).toBe(2000);
    expect(layout.points).toHaveLength(4);
    expect(layout.linePath.startsWith('M')).toBe(true);
    expect(layout.areaPath.endsWith('Z')).toBe(true);
    expect(layout.axisIndices[0]).toBe(0);
    expect(layout.axisIndices[layout.axisIndices.length - 1]).toBe(3);
  });

  test('useTodayKey deduplicates AppState listeners across multiple mounted consumers', async () => {
    const remove = jest.fn();
    const spy = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation(() => ({ remove }));
    spy.mockClear();

    function Consumer() {
      useTodayKey();
      return null;
    }

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    try {
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <>
            <Consumer />
            <Consumer />
            <Consumer />
          </>,
        );
      });
      expect(spy).toHaveBeenCalledTimes(1);
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
      spy.mockRestore();
    }
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
