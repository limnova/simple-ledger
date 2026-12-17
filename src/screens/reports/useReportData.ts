import { useMemo } from 'react';
import dayjs from 'dayjs';
import type { DonutSlice } from '../../components/charts/DonutChart';
import { useTodayKey } from '../../hooks/useTodayKey';
import type { ReportMode } from '../../store/useUiStore';
import { colors, type CategoryMeta } from '../../theme/tokens';
import type {
  CustomCategories,
  LedgerRecord,
  RecordType,
} from '../../types/ledger';
import { catOf, daysInMonth, type YearMonth } from '../../utils/ledger';
import {
  getDrillTargetMonth,
  resolvePeriodDivisor,
  resolvePeriodRange,
  resolvePrevPeriodRange,
  stepReportPeriod,
  type PeriodShiftResult,
} from './reportPeriod';

export { getDrillTargetMonth, stepReportPeriod, type PeriodShiftResult };

export interface ReportRankRow {
  cat: CategoryMeta;
  val: number;
  pct: number;
}

export interface ReportData {
  start: string;
  end: string;
  periodLabel: string;
  total: number;
  avg: number;
  avgFloat: number;
  delta: number;
  balance: number;
  avgWord: string;
  count: number;
  trendValues: number[];
  trendLabels: string[];
  trendInitIdx: number;
  monthlyValues: number[];
  donutSlices: DonutSlice[];
  rankRows: ReportRankRow[];
}

export interface UseReportDataParams {
  records: readonly LedgerRecord[];
  mode: ReportMode;
  type: RecordType;
  weekStart: string;
  month: YearMonth;
  year: number;
  customCategories?: CustomCategories;
}

export interface UseReportDataResult {
  reportData: ReportData;
  periodWord: string;
  isCurrent: boolean;
  typeWord: string;
  cmpWord: string;
  today: string;
  curMo: YearMonth;
  curYear: number;
}

function buildDonutSlices(rows: readonly ReportRankRow[]): DonutSlice[] {
  if (rows.length <= 6) {
    return rows.map(row => ({
      key: row.cat.key,
      name: row.cat.name,
      color: row.cat.color,
      value: row.val,
    }));
  }
  let restVal = 0;
  for (let i = 5; i < rows.length; i++) {
    restVal += rows[i].val;
  }
  return [
    ...rows.slice(0, 5).map(row => ({
      key: row.cat.key,
      name: row.cat.name,
      color: row.cat.color,
      value: row.val,
    })),
    {
      key: '__rest',
      name: '其他',
      color: colors.mutedGray,
      value: restVal,
      isRest: true,
    },
  ];
}

function findMaxIndex(values: readonly number[]): number {
  let maxIdx = 0;
  let maxVal = values[0] ?? 0;
  for (let i = 1; i < values.length; i++) {
    if (values[i] > maxVal) {
      maxVal = values[i];
      maxIdx = i;
    }
  }
  return maxIdx;
}

export function computeReportData(
  params: UseReportDataParams & { today: string; curMo: YearMonth },
): ReportData {
  const {
    records,
    mode,
    type,
    weekStart,
    month,
    year,
    customCategories,
    today,
    curMo,
  } = params;

  const { start, end, periodLabel } = resolvePeriodRange(
    mode,
    weekStart,
    month,
    year,
  );
  const prevRange = resolvePrevPeriodRange(mode, weekStart, month, year);

  let trendValues: number[] = [];
  let trendLabels: string[] = [];
  let monthlyValues: number[] = [];
  let weekDateIndex: Map<string, number> | null = null;

  if (mode === 'year') {
    monthlyValues = new Array<number>(12).fill(0);
  } else if (mode === 'month') {
    const days = daysInMonth(month);
    trendValues = new Array<number>(days).fill(0);
    const mPad = String(month.m).padStart(2, '0');
    trendLabels = new Array<string>(days);
    for (let i = 0; i < days; i++) {
      trendLabels[i] = `${mPad}.${String(i + 1).padStart(2, '0')}`;
    }
  } else {
    const startD = dayjs(start);
    trendValues = new Array<number>(7).fill(0);
    trendLabels = new Array<string>(7);
    weekDateIndex = new Map<string, number>();
    for (let i = 0; i < 7; i++) {
      const d = startD.add(i, 'day');
      weekDateIndex.set(d.format('YYYY-MM-DD'), i);
      trendLabels[i] = d.format('MM.DD');
    }
  }

  let total = 0;
  let count = 0;
  let periodIncome = 0;
  let periodExpense = 0;
  let prevTotal = 0;
  const catTotals = new Map<string, number>();

  // 单次扫描全量账单，同步聚合当期汇总、结余、上期对比、趋势桶与分类排行
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    const d = r.date;

    if (d >= start && d <= end) {
      if (r.type === 'income') {
        periodIncome += r.amount;
      } else {
        periodExpense += r.amount;
      }

      if (r.type === type) {
        total += r.amount;
        count += 1;
        catTotals.set(r.cat, (catTotals.get(r.cat) ?? 0) + r.amount);

        if (mode === 'year') {
          const mi = Number(d.slice(5, 7)) - 1;
          if (mi >= 0 && mi < 12) {
            monthlyValues[mi] += r.amount;
          }
        } else if (mode === 'month') {
          const di = Number(d.slice(8, 10)) - 1;
          if (di >= 0 && di < trendValues.length) {
            trendValues[di] += r.amount;
          }
        } else if (weekDateIndex) {
          const wi = weekDateIndex.get(d);
          if (wi !== undefined) {
            trendValues[wi] += r.amount;
          }
        }
      }
    } else if (r.type === type && d >= prevRange.start && d <= prevRange.end) {
      prevTotal += r.amount;
    }
  }

  const divisor = resolvePeriodDivisor({
    mode,
    start,
    end,
    month,
    year,
    today,
    curMo,
  });

  let trendInitIdx = 0;
  if (mode !== 'year') {
    if (today >= start && today <= end) {
      trendInitIdx =
        mode === 'month'
          ? Math.max(0, (Number(today.slice(8, 10)) || 1) - 1)
          : weekDateIndex?.get(today) ?? 0;
    } else {
      trendInitIdx = findMaxIndex(trendValues);
    }
  }

  const sortedCats = [...catTotals.entries()].sort((a, b) => b[1] - a[1]);
  const rankRows: ReportRankRow[] = sortedCats.map(([key, val]) => ({
    cat: catOf(type, key, customCategories),
    val,
    pct: total > 0 ? (val / total) * 100 : 0,
  }));

  return {
    start,
    end,
    periodLabel,
    total,
    avg: Math.round(total / divisor),
    avgFloat: total / divisor,
    delta: total - prevTotal,
    balance: periodIncome - periodExpense,
    avgWord: mode === 'year' ? '月均' : '日均',
    count,
    trendValues,
    trendLabels,
    trendInitIdx,
    monthlyValues,
    donutSlices: buildDonutSlices(rankRows),
    rankRows,
  };
}

export function useReportData({
  records,
  mode,
  type,
  weekStart,
  month,
  year,
  customCategories,
}: UseReportDataParams): UseReportDataResult {
  const { today, currentMo: curMo } = useTodayKey();
  const curYear = curMo.y;

  const reportData = useMemo<ReportData>(
    () =>
      computeReportData({
        records,
        mode,
        type,
        weekStart,
        month,
        year,
        customCategories,
        today,
        curMo,
      }),
    [curMo, customCategories, mode, month, records, today, type, weekStart, year],
  );

  const isCurrent = today >= reportData.start && today <= reportData.end;
  const unit = mode === 'week' ? '周' : mode === 'month' ? '月' : '年';
  return {
    reportData,
    isCurrent,
    periodWord: (isCurrent ? '本' : '该') + unit,
    typeWord: type === 'expense' ? '支出' : '收入',
    cmpWord: (isCurrent ? '上' : '前一') + unit,
    today,
    curMo,
    curYear,
  };
}
