import dayjs from 'dayjs';
import type { ReportMode } from '../../store/useUiStore';
import {
  addDaysStr,
  daysInMonth,
  monthLabel,
  stepMonth,
  type YearMonth,
} from '../../utils/ledger';

export type PeriodShiftResult =
  | { ok: false; message: string }
  | { ok: true; kind: 'week'; weekStart: string }
  | { ok: true; kind: 'month'; month: YearMonth }
  | { ok: true; kind: 'year'; year: number };

export interface PeriodRange {
  start: string;
  end: string;
  periodLabel: string;
}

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
    const next = stepMonth(month, delta, curMo);
    if (!next) {
      return { ok: false, message: '还没到这个月哦' };
    }
    return { ok: true, kind: 'month', month: next };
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
    const endYear = Number(periodEnd.slice(0, 4));
    const endMonth = Number(periodEnd.slice(5, 7));
    if (endYear > curYear || (endYear === curYear && endMonth > curMo.m)) {
      return curMo;
    }
    return { y: endYear, m: endMonth };
  }
  return {
    y: year,
    m: year === curYear ? curMo.m : 12,
  };
}

export function resolvePeriodRange(
  mode: ReportMode,
  weekStart: string,
  month: YearMonth,
  year: number,
): PeriodRange {
  if (mode === 'week') {
    const end = addDaysStr(weekStart, 6);
    const label = `${weekStart.replace(/-/g, '.')}~${end
      .slice(5)
      .replace('-', '.')}`;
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

export function resolvePrevPeriodRange(
  mode: ReportMode,
  weekStart: string,
  month: YearMonth,
  year: number,
): { start: string; end: string } {
  if (mode === 'week') {
    return {
      start: addDaysStr(weekStart, -7),
      end: addDaysStr(weekStart, -1),
    };
  }
  if (mode === 'month') {
    const prevMonth =
      month.m === 1
        ? { y: month.y - 1, m: 12 }
        : { y: month.y, m: month.m - 1 };
    const dim = daysInMonth(prevMonth);
    const mPad = String(prevMonth.m).padStart(2, '0');
    return {
      start: `${prevMonth.y}-${mPad}-01`,
      end: `${prevMonth.y}-${mPad}-${String(dim).padStart(2, '0')}`,
    };
  }
  const py = year - 1;
  return {
    start: `${py}-01-01`,
    end: `${py}-12-31`,
  };
}

export function resolvePeriodDivisor(params: {
  mode: ReportMode;
  start: string;
  end: string;
  month: YearMonth;
  year: number;
  today: string;
  curMo: YearMonth;
}): number {
  const { mode, start, end, month, year, today, curMo } = params;
  let rawDivisor: number;
  if (mode === 'week') {
    rawDivisor =
      today >= start && today <= end
        ? dayjs(today).diff(dayjs(start), 'day') + 1
        : 7;
  } else if (mode === 'month') {
    const isCur = month.y === curMo.y && month.m === curMo.m;
    rawDivisor = isCur ? Number(today.slice(8, 10)) || 1 : daysInMonth(month);
  } else {
    rawDivisor = year === curMo.y ? curMo.m : 12;
  }
  return Math.max(rawDivisor, 1);
}
