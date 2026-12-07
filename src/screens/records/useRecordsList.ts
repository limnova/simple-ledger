import { useMemo } from 'react';
import { useTodayKey } from '../../hooks/useTodayKey';
import type { SearchScope, SortMode, TypeFilter } from '../../store/useUiStore';
import type { CategoryMeta } from '../../theme/tokens';
import type { CustomCategories, LedgerRecord } from '../../types/ledger';
import {
  catOf,
  dayLabel,
  monthRecords,
  sumByType,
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

export interface ComputeRecordsListParams {
  records: readonly LedgerRecord[];
  month: YearMonth;
  curMo: YearMonth;
  today: string;
  typeFilter: TypeFilter;
  catFilter: string | null;
  search: string;
  searchScope: SearchScope;
  sort: SortMode;
  customCategories?: CustomCategories;
}

export interface UseRecordsListResult {
  curMo: YearMonth;
  isCurMonth: boolean;
  isGlobalScope: boolean;
  todayOut: number;
  monthOut: number;
  monthIn: number;
  matchedCount: number;
  matchedOut: number;
  matchedIn: number;
  rows: ListRowItem[];
  activeCatMeta: CategoryMeta | null;
  hasActiveFilter: boolean;
}

function formatGroupDateTitle(
  dateStr: string,
  curYear: number,
  includeYear: boolean,
): string {
  const base = dayLabel(dateStr);
  if (!includeYear) {
    return base;
  }
  const y = Number(dateStr.slice(0, 4));
  if (y && y !== curYear) {
    return `${y}年 ${base}`;
  }
  return base;
}

function buildFlatRows(
  sorted: readonly LedgerRecord[],
  sort: SortMode,
  curYear: number,
  includeYear: boolean,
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
        title: formatGroupDateTitle(date, curYear, includeYear),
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

export function computeRecordsList({
  records,
  month,
  curMo,
  today,
  typeFilter,
  catFilter,
  search,
  searchScope,
  sort,
  customCategories,
}: ComputeRecordsListParams): UseRecordsListResult {
  const isCurMonth = month.y === curMo.y && month.m === curMo.m;
  const isGlobalScope = searchScope === 'all';

  const todayOut = sumByType(
    records.filter(r => r.date === today),
    'expense',
  );
  const mAll = monthRecords(records, month);
  const monthOut = sumByType(mAll, 'expense');
  const monthIn = sumByType(mAll, 'income');

  let filtered: readonly LedgerRecord[] = isGlobalScope ? records : mAll;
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
        catOf(r.type, r.cat, customCategories).name.toLowerCase().includes(q),
    );
  }

  const sorted = [...filtered].sort(
    sort === 'time'
      ? (a, b) => b.date.localeCompare(a.date) || b.ts - a.ts
      : (a, b) => b.amount - a.amount,
  );

  const matchedOut = sumByType(sorted, 'expense');
  const matchedIn = sumByType(sorted, 'income');

  const activeCatMeta =
    catFilter && typeFilter !== 'all'
      ? catOf(typeFilter, catFilter, customCategories)
      : null;
  const hasActiveFilter =
    search.trim().length > 0 ||
    catFilter !== null ||
    typeFilter !== 'all' ||
    isGlobalScope;

  return {
    curMo,
    isCurMonth,
    isGlobalScope,
    todayOut,
    monthOut,
    monthIn,
    matchedCount: sorted.length,
    matchedOut,
    matchedIn,
    rows: buildFlatRows(sorted, sort, curMo.y, isGlobalScope),
    activeCatMeta,
    hasActiveFilter,
  };
}

interface UseRecordsListParams {
  records: readonly LedgerRecord[];
  month: YearMonth;
  typeFilter: TypeFilter;
  catFilter: string | null;
  search: string;
  searchScope: SearchScope;
  sort: SortMode;
  customCategories?: CustomCategories;
}

export function useRecordsList({
  records,
  month,
  typeFilter,
  catFilter,
  search,
  searchScope,
  sort,
  customCategories,
}: UseRecordsListParams): UseRecordsListResult {
  const { today, currentMo: curMo } = useTodayKey();

  return useMemo(
    () =>
      computeRecordsList({
        records,
        month,
        curMo,
        today,
        typeFilter,
        catFilter,
        search,
        searchScope,
        sort,
        customCategories,
      }),
    [
      catFilter,
      curMo,
      customCategories,
      month,
      records,
      search,
      searchScope,
      sort,
      today,
      typeFilter,
    ],
  );
}
