import { useMemo } from 'react';
import { useTodayKey } from '../../hooks/useTodayKey';
import type {
  RecordsRange,
  SearchScope,
  SortMode,
  TypeFilter,
} from '../../store/useUiStore';
import type { CategoryMeta } from '../../theme/tokens';
import type { CustomCategories, LedgerRecord } from '../../types/ledger';
import {
  addDaysStr,
  catOf,
  compareRecordsByDateDesc,
  dayLabel,
  monthKey,
  stepMonth,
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
      category: CategoryMeta;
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
  const next = stepMonth(month, delta, curMo);
  if (!next) {
    return { ok: false, message: '还没到这个月哦' };
  }
  return { ok: true, month: next };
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
  range?: RecordsRange | null;
  sort: SortMode;
  customCategories?: CustomCategories;
}

export interface UseRecordsListResult {
  curMo: YearMonth;
  isCurMonth: boolean;
  isGlobalScope: boolean;
  matchedCount: number;
  matchedOut: number;
  matchedIn: number;
  rows: ListRowItem[];
  activeCatMeta: CategoryMeta | null;
  hasActiveFilter: boolean;
}

function formatGroupDateTitle(
  dateStr: string,
  today: string,
  yesterday: string,
  curYear: number,
  includeYear: boolean,
): string {
  const base = dayLabel(dateStr, today, yesterday);
  if (!includeYear) {
    return base;
  }
  const y = Number(dateStr.slice(0, 4));
  if (y && y !== curYear) {
    return `${y}年 ${base}`;
  }
  return base;
}

interface DayGroup {
  items: LedgerRecord[];
  dayOut: number;
  dayIn: number;
}

function buildFlatRows(
  sorted: readonly LedgerRecord[],
  sort: SortMode,
  today: string,
  curYear: number,
  includeYear: boolean,
  customCategories?: CustomCategories,
): ListRowItem[] {
  const flat: ListRowItem[] = [];
  if (sort === 'time') {
    const yesterday = addDaysStr(today, -1);
    const groups = new Map<string, DayGroup>();
    for (let i = 0; i < sorted.length; i++) {
      const r = sorted[i];
      let group = groups.get(r.date);
      if (!group) {
        group = { items: [], dayOut: 0, dayIn: 0 };
        groups.set(r.date, group);
      }
      group.items.push(r);
      if (r.type === 'expense') {
        group.dayOut += r.amount;
      } else {
        group.dayIn += r.amount;
      }
    }
    groups.forEach((group, date) => {
      flat.push({
        kind: 'header',
        key: `h-${date}`,
        title: formatGroupDateTitle(date, today, yesterday, curYear, includeYear),
        dayOut: group.dayOut,
        dayIn: group.dayIn,
      });
      const lastIdx = group.items.length - 1;
      for (let idx = 0; idx < group.items.length; idx++) {
        const record = group.items[idx];
        flat.push({
          kind: 'record',
          key: record.id,
          record,
          category: catOf(record.type, record.cat, customCategories),
          isFirst: idx === 0,
          isLast: idx === lastIdx,
        });
      }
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
    const lastIdx = sorted.length - 1;
    for (let idx = 0; idx < sorted.length; idx++) {
      const record = sorted[idx];
      flat.push({
        kind: 'record',
        key: record.id,
        record,
        category: catOf(record.type, record.cat, customCategories),
        isFirst: idx === 0,
        isLast: idx === lastIdx,
      });
    }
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
  range,
  sort,
  customCategories,
}: ComputeRecordsListParams): UseRecordsListResult {
  const isCurMonth = month.y === curMo.y && month.m === curMo.m;
  const isGlobalScope = searchScope === 'all';
  const mKey = !isGlobalScope && !range ? monthKey(month) : '';
  const q = search.trim().toLowerCase();

  const matched: LedgerRecord[] = [];
  let matchedOut = 0;
  let matchedIn = 0;

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    if (!isGlobalScope) {
      if (range) {
        if (r.date < range.start || r.date > range.end) {
          continue;
        }
      } else if (!r.date.startsWith(mKey)) {
        continue;
      }
    }
    if (typeFilter !== 'all' && r.type !== typeFilter) {
      continue;
    }
    if (catFilter && typeFilter !== 'all' && r.cat !== catFilter) {
      continue;
    }
    if (q) {
      const noteMatch = (r.note || '').toLowerCase().includes(q);
      if (
        !noteMatch &&
        !catOf(r.type, r.cat, customCategories).name.toLowerCase().includes(q)
      ) {
        continue;
      }
    }
    matched.push(r);
    if (r.type === 'expense') {
      matchedOut += r.amount;
    } else {
      matchedIn += r.amount;
    }
  }

  matched.sort(
    sort === 'time'
      ? compareRecordsByDateDesc
      : (a, b) => b.amount - a.amount,
  );

  const activeCatMeta =
    catFilter && typeFilter !== 'all'
      ? catOf(typeFilter, catFilter, customCategories)
      : null;
  const hasActiveFilter =
    q.length > 0 ||
    catFilter !== null ||
    typeFilter !== 'all' ||
    isGlobalScope ||
    Boolean(range);

  return {
    curMo,
    isCurMonth,
    isGlobalScope,
    matchedCount: matched.length,
    matchedOut,
    matchedIn,
    rows: buildFlatRows(
      matched,
      sort,
      today,
      curMo.y,
      isGlobalScope || Boolean(range),
      customCategories,
    ),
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
  range?: RecordsRange | null;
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
  range,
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
        range,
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
      range,
      sort,
      today,
      typeFilter,
    ],
  );
}
