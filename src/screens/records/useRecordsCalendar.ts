import { useMemo } from 'react';
import type { DayOverrides, LedgerRecord } from '../../types/ledger';
import {
  buildMonthCalendarGrid,
  countMonthDayTypes,
  getCalendarDayInfo,
  type CalendarDayInfo,
  type MonthDayTypeCounts,
} from '../../utils/cnCalendar';
import { monthKey, type YearMonth } from '../../utils/ledger';

export interface DailyTotals {
  out: number;
  in: number;
}

export interface UseRecordsCalendarResult {
  weeks: (CalendarDayInfo | null)[][];
  dailyTotals: Map<string, DailyTotals>;
  counts: MonthDayTypeCounts;
  selectedInfo: CalendarDayInfo | null;
}

const TRAILING_ZERO_RE = /\.?0+$/;

/**
 * 日历格子专用超紧凑金额格式化（单位：分），确保在 1/7 屏宽内不换行。
 */
export function fmtCalendarAmount(cents: number): string {
  const abs = Math.abs(cents);
  if (abs >= 1_000_000) {
    const wan = (abs / 1_000_000).toFixed(1).replace(TRAILING_ZERO_RE, '');
    return `${wan}万`;
  }
  const yuan = abs / 100;
  if (abs >= 100_000) {
    return String(Math.round(yuan));
  }
  if (abs % 100 === 0) {
    return String(Math.trunc(yuan));
  }
  return yuan.toFixed(1).replace(TRAILING_ZERO_RE, '');
}

export function useRecordsCalendar(
  records: readonly LedgerRecord[],
  month: YearMonth,
  dayOverrides: DayOverrides,
  selectedDate: string | null,
): UseRecordsCalendarResult {
  const prefix = monthKey(month);

  const dailyTotals = useMemo(() => {
    const map = new Map<string, DailyTotals>();
    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      if (!r.date.startsWith(prefix)) {
        continue;
      }
      let entry = map.get(r.date);
      if (!entry) {
        entry = { out: 0, in: 0 };
        map.set(r.date, entry);
      }
      if (r.type === 'expense') {
        entry.out += r.amount;
      } else {
        entry.in += r.amount;
      }
    }
    return map;
  }, [prefix, records]);

  const weeks = useMemo(
    () => buildMonthCalendarGrid(month, dayOverrides),
    [dayOverrides, month],
  );

  const counts = useMemo(
    () => countMonthDayTypes(month, dayOverrides),
    [dayOverrides, month],
  );

  const selectedInfo = useMemo(() => {
    if (!selectedDate || !selectedDate.startsWith(prefix)) {
      return null;
    }
    return getCalendarDayInfo(selectedDate, dayOverrides);
  }, [dayOverrides, prefix, selectedDate]);

  return {
    weeks,
    dailyTotals,
    counts,
    selectedInfo,
  };
}
