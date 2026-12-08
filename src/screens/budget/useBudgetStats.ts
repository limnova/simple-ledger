import { useMemo } from 'react';
import { getCategoriesForType } from '../../domain/categories';
import { colors } from '../../theme/tokens';
import type {
  Budgets,
  CategoryMeta,
  CustomCategories,
  LedgerRecord,
} from '../../types/ledger';
import {
  daysInMonth,
  monthRecords,
  sumByType,
  type YearMonth,
} from '../../utils/ledger';

export interface BudgetStats {
  spent: number;
  total: number;
  remain: number;
  pct: number;
  timePct: number;
  daysLeft: number;
  allocTotal: number;
  catSpent: Map<string, number>;
  sortedCats: CategoryMeta[];
  spendBarColor: string;
  verdictText: string;
  verdictColor: string;
}

export interface ComputeBudgetStatsParams {
  records: readonly LedgerRecord[];
  budgets: Budgets;
  customCategories: CustomCategories;
  curMo: YearMonth;
  todayDayOfMonth: number;
}

export function computeBudgetStats({
  records,
  budgets,
  customCategories,
  curMo,
  todayDayOfMonth,
}: ComputeBudgetStatsParams): BudgetStats {
  const dim = daysInMonth(curMo);
  const clampedDay = Math.min(Math.max(todayDayOfMonth, 1), dim);
  const daysLeft = Math.max(dim - clampedDay + 1, 1);

  const mRecs = monthRecords(records, curMo);
  const spent = sumByType(mRecs, 'expense');
  const catSpent = new Map<string, number>();

  for (let i = 0; i < mRecs.length; i++) {
    const r = mRecs[i];
    if (r.type === 'expense') {
      catSpent.set(r.cat, (catSpent.get(r.cat) ?? 0) + r.amount);
    }
  }

  const expenseCats = getCategoriesForType('expense', customCategories);
  const sortedCats = [...expenseCats].sort((a, b) => {
    const ba = budgets.cats[a.key] ?? 0;
    const bb = budgets.cats[b.key] ?? 0;
    return Number(bb > 0) - Number(ba > 0) || bb - ba;
  });

  const allocTotal = Object.values(budgets.cats).reduce((acc, v) => acc + v, 0);
  const total = budgets.total || 0;
  const remain = total - spent;
  const pct = total > 0 ? spent / total : 0;
  const timePct = clampedDay / dim;

  const spendBarColor =
    pct >= 1
      ? colors.danger
      : pct > timePct + 0.1
        ? colors.warn
        : colors.peach2;

  let verdictText = '设置总预算，开始跟踪支出节奏';
  let verdictColor: string = colors.ink3;
  if (total > 0) {
    if (pct >= 1) {
      verdictText = '已经超支，先暂停非必要支出';
      verdictColor = colors.danger;
    } else if (pct > timePct + 0.1) {
      verdictText = '支出快于时间进度，稍微放慢一点';
      verdictColor = colors.warn;
    } else {
      verdictText = '支出节奏健康，继续保持';
      verdictColor = colors.ok;
    }
  }

  return {
    spent,
    total,
    remain,
    pct,
    timePct,
    daysLeft,
    allocTotal,
    catSpent,
    sortedCats,
    spendBarColor,
    verdictText,
    verdictColor,
  };
}

export function useBudgetStats(
  records: readonly LedgerRecord[],
  budgets: Budgets,
  customCategories: CustomCategories,
  curMo: YearMonth,
  today: string,
): BudgetStats {
  const todayDayOfMonth = Number(today.slice(8, 10)) || new Date().getDate();

  return useMemo(
    () =>
      computeBudgetStats({
        records,
        budgets,
        customCategories,
        curMo,
        todayDayOfMonth,
      }),
    [budgets, curMo, customCategories, records, todayDayOfMonth],
  );
}
