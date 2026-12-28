import dayjs from 'dayjs';
import type {
  DayOverrides,
  LedgerRecord,
  RecurringFrequency,
  RecurringRule,
} from '../types/ledger';
import { isWorkday } from './cnCalendar';
import { addDaysStr } from './ledger';

const MAX_BACKFILL_DAYS = 60;

const SHORT_WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'] as const;

export const FREQUENCY_OPTIONS: readonly {
  key: RecurringFrequency;
  label: string;
  shortLabel: string;
}[] = [
  { key: 'workdays', label: '仅工作日', shortLabel: '工作日' },
  { key: 'daily', label: '每天', shortLabel: '每天' },
  { key: 'restdays', label: '仅休息日', shortLabel: '休息日' },
  { key: 'weekly', label: '每周', shortLabel: '每周' },
  { key: 'monthly', label: '每月', shortLabel: '每月' },
];

export function doesRuleMatchDate(
  rule: RecurringRule,
  dateStr: string,
  dayOverrides?: DayOverrides,
): boolean {
  if (!rule.enabled || dateStr < rule.startDate) {
    return false;
  }

  switch (rule.frequency) {
    case 'daily':
      return true;
    case 'workdays':
      return isWorkday(dateStr, dayOverrides);
    case 'restdays':
      return !isWorkday(dateStr, dayOverrides);
    case 'weekly': {
      const days = rule.weekdays;
      if (!days || days.length === 0) {
        return false;
      }
      return days.includes(dayjs(dateStr).day());
    }
    case 'monthly': {
      const targetDay = rule.dayOfMonth ?? Number(rule.startDate.slice(8, 10));
      const d = dayjs(dateStr);
      const effectiveDay = Math.min(Math.max(1, targetDay), d.daysInMonth());
      return d.date() === effectiveDay;
    }
  }
}

export function describeRecurringRule(rule: RecurringRule): string {
  switch (rule.frequency) {
    case 'daily':
      return '每天';
    case 'workdays':
      return '仅工作日（联动节假日）';
    case 'restdays':
      return '仅休息日';
    case 'weekly': {
      const sorted = [...(rule.weekdays ?? [])].sort(
        (a, b) => ((a + 6) % 7) - ((b + 6) % 7),
      );
      if (sorted.length === 0) {
        return '每周';
      }
      return `每周${sorted.map(d => SHORT_WEEKDAYS[d]).join('、')}`;
    }
    case 'monthly': {
      const day = rule.dayOfMonth ?? Number(rule.startDate.slice(8, 10));
      return `每月 ${day} 日`;
    }
  }
}

export interface RecurringSyncResult {
  newRecords: LedgerRecord[];
  updatedRules: RecurringRule[];
  changed: boolean;
}

/**
 * 计算截至 today 所有到期未生成的固定账单，并推进每条规则的 lastGeneratedDate。
 * 已生成过的日期即使账单被手动修改或删除也不会重复补记。
 */
export function computeDueRecurringRecords(
  rules: readonly RecurringRule[],
  today: string,
  dayOverrides: DayOverrides | undefined,
  existingRecords: readonly LedgerRecord[],
  nowMs: number = Date.now(),
): RecurringSyncResult {
  if (rules.length === 0) {
    return { newRecords: [], updatedRules: [], changed: false };
  }

  const existingKeys = new Set<string>();
  for (let i = 0; i < existingRecords.length; i++) {
    const r = existingRecords[i];
    if (r.recurringRuleId) {
      existingKeys.add(`${r.recurringRuleId}:${r.date}`);
    }
  }

  const earliestAllowed = addDaysStr(today, -(MAX_BACKFILL_DAYS - 1));
  const newRecords: LedgerRecord[] = [];
  let changed = false;

  const updatedRules = rules.map((rule, ruleIdx) => {
    if (!rule.enabled || rule.startDate > today) {
      return rule;
    }

    const nextStart = rule.lastGeneratedDate
      ? addDaysStr(rule.lastGeneratedDate, 1)
      : rule.startDate;

    if (nextStart > today) {
      return rule;
    }

    let cursor = nextStart < earliestAllowed ? earliestAllowed : nextStart;
    if (cursor < rule.startDate) {
      cursor = rule.startDate;
    }

    let seq = 0;
    while (cursor <= today) {
      if (doesRuleMatchDate(rule, cursor, dayOverrides)) {
        const dedupeKey = `${rule.id}:${cursor}`;
        if (!existingKeys.has(dedupeKey)) {
          existingKeys.add(dedupeKey);
          newRecords.push({
            id: `rec-${rule.id}-${cursor}-${nowMs}-${ruleIdx}-${seq++}`,
            type: rule.type,
            cat: rule.cat,
            amount: rule.amount,
            date: cursor,
            note: rule.note,
            ts: nowMs + seq,
            recurringRuleId: rule.id,
          });
        }
      }
      cursor = addDaysStr(cursor, 1);
    }

    changed = true;
    return {
      ...rule,
      lastGeneratedDate: today,
    };
  });

  return { newRecords, updatedRules, changed };
}
