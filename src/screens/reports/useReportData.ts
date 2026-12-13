import { useMemo } from 'react';
import dayjs from 'dayjs';
import { useTodayKey } from '../../hooks/useTodayKey';
import type { DonutSlice } from '../../components/charts/DonutChart';
import type { ReportMode } from '../../store/useUiStore';
import type { CategoryMeta } from '../../theme/tokens';
import type {
  CustomCategories,
  LedgerRecord,
  RecordType,
} from '../../types/ledger';
import {
  addDaysStr,
  catOf,
  daysInMonth,
  monthLabel,
  monthRecords,
  rangeRecords,
  rankByCat,
  sumByType,
  type YearMonth,
} from '../../utils/ledger';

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

export type PeriodShiftResult =
  | { ok: false; message: string }
  | { ok: true; kind: 'week'; weekStart: string }
  | { ok: true; kind: 'month'; month: YearMonth }
  | { ok: true; kind: 'year'; year: number };

export function stepReportPeriod(params: {
  mode: ReportMode;
  weekStart: string;
  month: YearMonth;
  year: number;
  delta: number;
  today: string;
  curMo: YearMonth;
  curYear: number;
}): PeriodShiftResult {
  const { mode, weekStart, month, year, delta, today, curMo, curYear } = params;

  if (mode === 'week') {
    const next = addDaysStr(weekStart, delta * 7);
    if (next > today) {
      return { ok: false, message: '还没到这一周哦' };
    }
    return { ok: true, kind: 'week', weekStart: next };
  }

  if (mode === 'month') {
    let { y, m } = month;
    m += delta;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    if (y > curMo.y || (y === curMo.y && m > curMo.m)) {
      return { ok: false, message: '还没到这个月哦' };
    }
    return { ok: true, kind: 'month', month: { y, m } };
  }

  if (year + delta > curYear) {
    return { ok: false, message: '还没到这一年哦' };
  }
  return { ok: true, kind: 'year', year: year + delta };
}

export function getDrillTargetMonth(params: {
  mode: ReportMode;
  month: YearMonth;
  year: number;
  periodEnd: string;
  curMo: YearMonth;
  curYear: number;
}): YearMonth {
  const { mode, month, year, periodEnd, curMo, curYear } = params;
  if (mode === 'month') {
    return month;
  }
  if (mode === 'week') {
    const endD = dayjs(periodEnd);
    if (
      endD.year() > curYear ||
      (endD.year() === curYear && endD.month() + 1 > curMo.m)
    )
      return curMo;
    return { y: endD.year(), m: endD.month() + 1 };
  }
  return {
    y: year,
    m: year === curYear ? curMo.m : 12,
  };
}

function toDonutSlice(
  type: RecordType,
  [key, value]: [string, number],
  customCategories?: CustomCategories,
): DonutSlice {
  const c = catOf(type, key, customCategories);
  return { key, name: c.name, color: c.color, value };
}

function buildDonutSlices(
  ranked: Array<[string, number]>,
  type: RecordType,
  customCategories?: CustomCategories,
): DonutSlice[] {
  if (ranked.length <= 6) {
    return ranked.map(entry => toDonutSlice(type, entry, customCategories));
  }
  const restVal = ranked.slice(5).reduce((acc, [, v]) => acc + v, 0);
  return [
    ...ranked
      .slice(0, 5)
      .map(entry => toDonutSlice(type, entry, customCategories)),
    {
      key: '__rest',
      name: '其他',
      color: '#8a8794',
      value: restVal,
      isRest: true,
    },
  ];
}

function resolvePeriodRange(
  mode: ReportMode,
  weekStart: string,
  month: YearMonth,
  year: number,
) {
  if (mode === 'week') {
    const end = addDaysStr(weekStart, 6);
    const label = `${dayjs(weekStart).format('YYYY.MM.DD')}~${dayjs(end).format(
      'MM.DD',
    )}`;
    return { start: weekStart, end, periodLabel: label };
  }
  if (mode === 'month') {
    const dim = daysInMonth(month);
    const mPad = String(month.m).padStart(2, '0');
    return {
      start: `${month.y}-${mPad}-01`,
      end: `${month.y}-${mPad}-${String(dim).padStart(2, '0')}`,
      periodLabel: monthLabel(month),
    };
  }
  return {
    start: `${year}-01-01`,
    end: `${year}-12-31`,
    periodLabel: `${year}年`,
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

  const reportData = useMemo<ReportData>(() => {
    const { start, end, periodLabel } = resolvePeriodRange(
      mode,
      weekStart,
      month,
      year,
    );
    const recs = rangeRecords(records, start, end);
    const typed = recs.filter(r => r.type === type);
    const total = typed.reduce((acc, r) => acc + r.amount, 0);
    const balance = sumByType(recs, 'income') - sumByType(recs, 'expense');

    // 上一期对比
    let prevRecs: LedgerRecord[];
    if (mode === 'week') {
      prevRecs = rangeRecords(
        records,
        addDaysStr(weekStart, -7),
        addDaysStr(weekStart, -1),
      );
    } else if (mode === 'month') {
      const pm =
        month.m === 1
          ? { y: month.y - 1, m: 12 }
          : { y: month.y, m: month.m - 1 };
      prevRecs = monthRecords(records, pm);
    } else {
      const py = String(year - 1);
      prevRecs = records.filter(r => r.date.startsWith(py));
    }
    const delta = total - sumByType(prevRecs, type);

    // 均摊除数
    const avgWord = mode === 'year' ? '月均' : '日均';
    let rawDivisor: number;
    if (mode === 'week') {
      rawDivisor =
        today >= start && today <= end
          ? dayjs(today).diff(dayjs(start), 'day') + 1
          : 7;
    } else if (mode === 'month') {
      const isCur = month.y === curMo.y && month.m === curMo.m;
      rawDivisor = isCur ? dayjs(today).date() : daysInMonth(month);
    } else {
      rawDivisor = year === curYear ? curMo.m : 12;
    }
    const divisor = Math.max(rawDivisor, 1);

    // 趋势数据
    let trendValues: number[] = [];
    let trendLabels: string[] = [];
    let trendInitIdx = 0;
    let monthlyValues: number[] = [];

    if (mode === 'year') {
      monthlyValues = Array.from({ length: 12 }, () => 0);
      typed.forEach(r => {
        const mi = Number(r.date.slice(5, 7)) - 1;
        if (mi >= 0 && mi < 12) {
          monthlyValues[mi] += r.amount;
        }
      });
    } else {
      const s = dayjs(start);
      const days = dayjs(end).diff(s, 'day') + 1;
      trendValues = Array.from({ length: days }, () => 0);
      typed.forEach(r => {
        const idx = dayjs(r.date).diff(s, 'day');
        if (idx >= 0 && idx < days) {
          trendValues[idx] += r.amount;
        }
      });
      trendLabels = trendValues.map((_, i) => s.add(i, 'day').format('MM.DD'));
      trendInitIdx =
        today >= start && today <= end
          ? dayjs(today).diff(s, 'day')
          : trendValues.indexOf(Math.max(...trendValues));
    }

    const ranked = rankByCat(typed);
    const donutSlices = buildDonutSlices(ranked, type, customCategories);
    const rankRows: ReportRankRow[] = ranked.map(([key, val]) => ({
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
      delta,
      balance,
      avgWord,
      count: typed.length,
      trendValues,
      trendLabels,
      trendInitIdx,
      monthlyValues,
      donutSlices,
      rankRows,
    };
  }, [
    curMo.m,
    curMo.y,
    curYear,
    customCategories,
    mode,
    month,
    records,
    today,
    type,
    weekStart,
    year,
  ]);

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
