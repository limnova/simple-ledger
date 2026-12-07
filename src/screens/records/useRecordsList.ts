import { useMemo } from 'react';
import type { SortMode, TypeFilter } from '../../store/useUiStore';
import type { CategoryMeta } from '../../theme/tokens';
import type { CustomCategories, LedgerRecord } from '../../types/ledger';
import {
  catOf,
  currentMonth,
  dayLabel,
  monthRecords,
  sumByType,
  todayStr,
  type YearMonth,
} from '../../utils/ledger';

export type ListRowItem =
  | {
      kind: 'header';
      key: string;
      title: string;
      dayOut: number;
      dayIn: number;
      countOnly?: number;
    }
  | {
      kind: 'record';
      key: string;
      record: LedgerRecord;
      isFirst: boolean;
      isLast: boolean;
    };

export type MonthShiftResult =
  | { ok: false; message: string }
  | { ok: true; month: YearMonth };

export function stepRecordsMonth(
  month: YearMonth,
  delta: number,
  curMo: YearMonth,
): MonthShiftResult {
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
  return { ok: true, month: { y, m } };
}

interface UseRecordsListParams {
  records: readonly LedgerRecord[];
  month: YearMonth;
  typeFilter: TypeFilter;
  catFilter: string | null;
  search: string;
  sort: SortMode;
  customCategories?: CustomCategories;
}

export interface UseRecordsListResult {
  curMo: YearMonth;
  isCurMonth: boolean;
  todayOut: number;
  monthOut: number;
  monthIn: number;
  rows: ListRowItem[];
  activeCatMeta: CategoryMeta | null;
  hasActiveFilter: boolean;
}

function buildFlatRows(
  sorted: readonly LedgerRecord[],
  sort: SortMode,
): ListRowItem[] {
  const flat: ListRowItem[] = [];
  if (sort === 'time') {
    const groups = new Map<string, LedgerRecord[]>();
    sorted.forEach(r => {
      const list = groups.get(r.date);
      if (list) {
        list.push(r);
      } else {
        groups.set(r.date, [r]);
      }
    });
    groups.forEach((items, date) => {
      flat.push({
        kind: 'header',
        key: `h-${date}`,
        title: dayLabel(date),
        dayOut: sumByType(items, 'expense'),
        dayIn: sumByType(items, 'income'),
      });
      items.forEach((record, idx) => {
        flat.push({
          kind: 'record',
          key: record.id,
          record,
          isFirst: idx === 0,
          isLast: idx === items.length - 1,
        });
      });
    });
    return flat;
  }

  if (sorted.length > 0) {
    flat.push({
      kind: 'header',
      key: 'h-amount',
      title: '按金额从高到低',
      dayOut: 0,
      dayIn: 0,
      countOnly: sorted.length,
    });
    sorted.forEach((record, idx) => {
      flat.push({
        kind: 'record',
        key: record.id,
        record,
        isFirst: idx === 0,
        isLast: idx === sorted.length - 1,
      });
    });
  }
  return flat;
}

export function useRecordsList({
  records,
  month,
  typeFilter,
  catFilter,
  search,
  sort,
  customCategories,
}: UseRecordsListParams): UseRecordsListResult {
  const curMo = currentMonth();
  const today = todayStr();
  const isCurMonth = month.y === curMo.y && month.m === curMo.m;

  const { todayOut, monthOut, monthIn, rows } = useMemo(() => {
    const tOut = sumByType(
      records.filter(r => r.date === today),
      'expense',
    );
    const mAll = monthRecords(records, month);
    const mOut = sumByType(mAll, 'expense');
    const mIn = sumByType(mAll, 'income');

    let filtered = mAll;
    if (typeFilter !== 'all') {
      filtered = filtered.filter(r => r.type === typeFilter);
    }
    if (catFilter && typeFilter !== 'all') {
      filtered = filtered.filter(
        r => r.cat === catFilter && r.type === typeFilter,
      );
    }
    const q = search.trim().toLowerCase();
    if (q) {
      filtered = filtered.filter(
        r =>
          (r.note || '').toLowerCase().includes(q) ||
          catOf(r.type, r.cat, customCategories).name.includes(q),
      );
    }

    const sorted = [...filtered].sort(
      sort === 'time'
        ? (a, b) => b.date.localeCompare(a.date) || b.ts - a.ts
        : (a, b) => b.amount - a.amount,
    );

    return {
      todayOut: tOut,
      monthOut: mOut,
      monthIn: mIn,
      rows: buildFlatRows(sorted, sort),
    };
  }, [catFilter, customCategories, month, records, search, sort, today, typeFilter]);

  const activeCatMeta =
    catFilter && typeFilter !== 'all'
      ? catOf(typeFilter, catFilter, customCategories)
      : null;
  const hasActiveFilter =
    search.trim().length > 0 || catFilter !== null || typeFilter !== 'all';

  return {
    curMo,
    isCurMonth,
    todayOut,
    monthOut,
    monthIn,
    rows,
    activeCatMeta,
    hasActiveFilter,
  };
}
