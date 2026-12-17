import { useMemo } from 'react';
import { useTodayKey } from '../../hooks/useTodayKey';
import type { CategoryMeta } from '../../theme/tokens';
import type {
  Budgets,
  CustomCategories,
  LedgerRecord,
  RecordType,
} from '../../types/ledger';
import {
  addDaysStr,
  catOf,
  compareRecordsByDateDesc,
  daysInMonth,
  formatShortMonthDay,
  mondayOfStr,
  monthKey,
  type YearMonth,
} from '../../utils/ledger';

export interface CategoryRankItem {
  cat: CategoryMeta;
  val: number;
  count: number;
  pct: number;
}

export interface RecentActivityItem {
  record: LedgerRecord;
  category: CategoryMeta;
  dateLabel: string;
}

export interface HomeTrioStats {
  todayOut: number;
  todayIn: number;
  weekOut: number;
  weekIn: number;
  yearOut: number;
  yearIn: number;
}

export interface HomeStats {
  curMo: YearMonth;
  today: string;
  nowYear: number;
  todayDayOfMonth: number;
  out: number;
  inc: number;
  bal: number;
  ratioPct: number;
  daysLeft: number;
  trio: HomeTrioStats;
  recent: RecentActivityItem[];
  daily: number[];
  dailyLabels: string[];
  dailyAvg: number;
  outCount: number;
  inCount: number;
  outRank: CategoryRankItem[];
  inRank: CategoryRankItem[];
  totalBudget: number;
  remainBudget: number;
  dailyAvail: number;
}

interface CatAccum {
  val: number;
  count: number;
}

function addToCatMap(map: Map<string, CatAccum>, key: string, amount: number) {
  const prev = map.get(key);
  if (prev) {
    prev.val += amount;
    prev.count += 1;
  } else {
    map.set(key, { val: amount, count: 1 });
  }
}

function insertTopRecent(top: LedgerRecord[], candidate: LedgerRecord, limit = 3) {
  let idx = top.length;
  while (idx > 0 && compareRecordsByDateDesc(candidate, top[idx - 1]) < 0) {
    idx -= 1;
  }
  if (idx < limit) {
    top.splice(idx, 0, candidate);
    if (top.length > limit) {
      top.pop();
    }
  }
}

function buildCategoryRankFromMap(
  map: Map<string, CatAccum>,
  type: RecordType,
  total: number,
  customCategories?: CustomCategories,
  limit?: number,
): CategoryRankItem[] {
  const sorted = [...map.entries()].sort((a, b) => b[1].val - a[1].val);
  const sliced = limit ? sorted.slice(0, limit) : sorted;
  return sliced.map(([key, { val, count }]) => ({
    cat: catOf(type, key, customCategories),
    val,
    count,
    pct: total > 0 ? (val / total) * 100 : 0,
  }));
}

export interface ComputeHomeStatsParams {
  records: readonly LedgerRecord[];
  budgets: Budgets;
  curMo: YearMonth;
  today: string;
  customCategories?: CustomCategories;
}

/**
 * 单次扫描全量账单，同步聚合本月结余、今/周/年三格、每日支出曲线、最近 3 笔与分类排行。
 */
export function computeHomeStats({
  records,
  budgets,
  curMo,
  today,
  customCategories,
}: ComputeHomeStatsParams): HomeStats {
  const nowYear = curMo.y;
  const yearStr = String(nowYear);
  const mKey = monthKey(curMo);
  const todayDayOfMonth = Number(today.slice(8, 10)) || 1;
  const dim = daysInMonth(curMo);
  const daysLeft = dim - todayDayOfMonth + 1;

  const weekStart = mondayOfStr(today);
  const weekEnd = addDaysStr(weekStart, 6);

  let out = 0;
  let inc = 0;
  let outCount = 0;
  let inCount = 0;
  let todayOut = 0;
  let todayIn = 0;
  let weekOut = 0;
  let weekIn = 0;
  let yearOut = 0;
  let yearIn = 0;

  const daily = new Array<number>(dim).fill(0);
  const outCatMap = new Map<string, CatAccum>();
  const inCatMap = new Map<string, CatAccum>();
  const topRecent: LedgerRecord[] = [];

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    const isExpense = r.type === 'expense';
    const d = r.date;

    if (d === today) {
      if (isExpense) {
        todayOut += r.amount;
      } else {
        todayIn += r.amount;
      }
    }
    if (d >= weekStart && d <= weekEnd) {
      if (isExpense) {
        weekOut += r.amount;
      } else {
        weekIn += r.amount;
      }
    }
    if (d.startsWith(yearStr)) {
      if (isExpense) {
        yearOut += r.amount;
      } else {
        yearIn += r.amount;
      }
    }
    if (d.startsWith(mKey)) {
      insertTopRecent(topRecent, r, 3);
      if (isExpense) {
        out += r.amount;
        outCount += 1;
        addToCatMap(outCatMap, r.cat, r.amount);
        const dayIdx = Number(d.slice(8, 10)) - 1;
        if (dayIdx >= 0 && dayIdx < dim) {
          daily[dayIdx] += r.amount;
        }
      } else {
        inc += r.amount;
        inCount += 1;
        addToCatMap(inCatMap, r.cat, r.amount);
      }
    }
  }

  const mPad = String(curMo.m).padStart(2, '0');
  const dailyLabels = new Array<string>(dim);
  for (let i = 0; i < dim; i++) {
    dailyLabels[i] = `${mPad}.${String(i + 1).padStart(2, '0')}`;
  }

  const recent: RecentActivityItem[] = topRecent.map(record => ({
    record,
    category: catOf(record.type, record.cat, customCategories),
    dateLabel: record.date === today ? '今天' : formatShortMonthDay(record.date),
  }));

  const bal = inc - out;
  const ratioPct = inc > 0 ? (out / inc) * 100 : 0;
  const totalBudget = budgets.total || 0;
  const remainBudget = totalBudget - out;
  const dailyAvail = Math.floor(
    Math.max(remainBudget, 0) / Math.max(daysLeft, 1),
  );

  return {
    curMo,
    today,
    nowYear,
    todayDayOfMonth,
    out,
    inc,
    bal,
    ratioPct,
    daysLeft,
    trio: { todayOut, todayIn, weekOut, weekIn, yearOut, yearIn },
    recent,
    daily,
    dailyLabels,
    dailyAvg: out / Math.max(todayDayOfMonth, 1),
    outCount,
    inCount,
    outRank: buildCategoryRankFromMap(
      outCatMap,
      'expense',
      out,
      customCategories,
      5,
    ),
    inRank: buildCategoryRankFromMap(inCatMap, 'income', inc, customCategories),
    totalBudget,
    remainBudget,
    dailyAvail,
  };
}

export function useHomeStats(
  records: readonly LedgerRecord[],
  budgets: Budgets,
  customCategories?: CustomCategories,
): HomeStats {
  const { today, currentMo: curMo } = useTodayKey({ refreshAtMidnight: true });

  return useMemo(
    () =>
      computeHomeStats({
        records,
        budgets,
        curMo,
        today,
        customCategories,
      }),
    [budgets, curMo, customCategories, records, today],
  );
}
