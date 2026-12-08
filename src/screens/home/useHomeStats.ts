import { useMemo } from 'react';
import { catOf } from '../../domain/categories';
import { useTodayKey } from '../../hooks/useTodayKey';
import type {
  Budgets,
  CategoryMeta,
  CustomCategories,
  LedgerRecord,
  RecordType,
} from '../../types/ledger';
import {
  addDaysStr,
  daysInMonth,
  mondayOfStr,
  monthRecords,
  rangeRecords,
  rankByCat,
  sumByType,
  type YearMonth,
} from '../../utils/ledger';

export interface CategoryRankItem {
  cat: CategoryMeta;
  val: number;
  count: number;
  pct: number;
}

export interface HomeTrioStats {
  todayOut: number;
  todayIn: number;
  weekOut: number;
  weekIn: number;
  yearOut: number;
  yearIn: number;
  sparkToday: number[];
  sparkWeek: number[];
  sparkYear: number[];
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
  ratioLabel: string;
  daysLeft: number;
  trio: HomeTrioStats;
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

function buildCategoryRank(
  recs: readonly LedgerRecord[],
  type: RecordType,
  total: number,
  customCategories?: CustomCategories,
  limit?: number,
): CategoryRankItem[] {
  const ranked = limit ? rankByCat(recs).slice(0, limit) : rankByCat(recs);
  const countByCat = new Map<string, number>();
  for (let i = 0; i < recs.length; i++) {
    countByCat.set(recs[i].cat, (countByCat.get(recs[i].cat) ?? 0) + 1);
  }
  return ranked.map(([key, val]) => ({
    cat: catOf(type, key, customCategories),
    val,
    count: countByCat.get(key) ?? 0,
    pct: total > 0 ? (val / total) * 100 : 0,
  }));
}

export function useHomeStats(
  records: readonly LedgerRecord[],
  budgets: Budgets,
  customCategories?: CustomCategories,
): HomeStats {
  const { today, currentMo: curMo } = useTodayKey();
  const nowYear = curMo.y;
  const yearStr = String(nowYear);
  const todayDayOfMonth = Number(today.slice(8, 10)) || 1;

  const stats = useMemo(() => {
    const mRecs = monthRecords(records, curMo);
    const out = sumByType(mRecs, 'expense');
    const inc = sumByType(mRecs, 'income');
    const bal = inc - out;
    const ratioPct = inc > 0 ? Math.min(100, (out / inc) * 100) : 0;
    const ratioLabel =
      inc > 0 ? `支出占收入 ${Math.round((out / inc) * 100)}%` : '本月暂无收入';

    const dim = daysInMonth(curMo);
    const daysLeft = dim - todayDayOfMonth + 1;

    // 今天 / 本周 / 本年
    const weekStart = mondayOfStr(today);
    const weekEnd = addDaysStr(weekStart, 6);
    const todayRecs = records.filter(r => r.date === today);
    const weekRecs = rangeRecords(records, weekStart, weekEnd);
    const yearRecs = records.filter(r => r.date.startsWith(yearStr));

    const dayOutMap = new Map<string, number>();
    const monthOutArr = Array.from({ length: 12 }, () => 0);
    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      if (r.type !== 'expense') {
        continue;
      }
      dayOutMap.set(r.date, (dayOutMap.get(r.date) ?? 0) + r.amount);
      if (r.date.startsWith(yearStr)) {
        const mi = Number(r.date.slice(5, 7)) - 1;
        if (mi >= 0 && mi < 12) {
          monthOutArr[mi] += r.amount;
        }
      }
    }

    const sparkToday = Array.from({ length: 7 }, (_, i) =>
      dayOutMap.get(addDaysStr(today, i - 6)) ?? 0,
    );
    const sparkWeek = Array.from({ length: 7 }, (_, i) =>
      dayOutMap.get(addDaysStr(weekStart, i)) ?? 0,
    );

    // 本月每日支出
    const daily = Array.from({ length: dim }, () => 0);
    const outRecs = mRecs.filter(r => r.type === 'expense');
    const inRecs = mRecs.filter(r => r.type === 'income');
    outRecs.forEach(r => {
      const idx = Number(r.date.slice(8, 10)) - 1;
      if (idx >= 0 && idx < dim) {
        daily[idx] += r.amount;
      }
    });
    const mPad = String(curMo.m).padStart(2, '0');
    const dailyLabels = daily.map(
      (_, i) => `${mPad}.${String(i + 1).padStart(2, '0')}`,
    );

    return {
      out,
      inc,
      bal,
      ratioPct,
      ratioLabel,
      daysLeft,
      trio: {
        todayOut: sumByType(todayRecs, 'expense'),
        todayIn: sumByType(todayRecs, 'income'),
        weekOut: sumByType(weekRecs, 'expense'),
        weekIn: sumByType(weekRecs, 'income'),
        yearOut: sumByType(yearRecs, 'expense'),
        yearIn: sumByType(yearRecs, 'income'),
        sparkToday,
        sparkWeek,
        sparkYear: monthOutArr,
      },
      daily,
      dailyLabels,
      dailyAvg: out / Math.max(todayDayOfMonth, 1),
      outCount: outRecs.length,
      inCount: inRecs.length,
      outRank: buildCategoryRank(outRecs, 'expense', out, customCategories, 5),
      inRank: buildCategoryRank(inRecs, 'income', inc, customCategories),
    };
  }, [curMo, customCategories, records, today, todayDayOfMonth, yearStr]);

  const totalBudget = budgets.total || 0;
  const remainBudget = totalBudget - stats.out;
  const dailyAvail = Math.floor(
    Math.max(remainBudget, 0) / Math.max(stats.daysLeft, 1),
  );

  return {
    curMo,
    today,
    nowYear,
    todayDayOfMonth,
    ...stats,
    totalBudget,
    remainBudget,
    dailyAvail,
  };
}
