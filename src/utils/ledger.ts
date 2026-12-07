import dayjs from 'dayjs';
import { categories, type CategoryMeta } from '../theme/tokens';
import type { CustomCategories, LedgerRecord, RecordType } from '../types/ledger';

export interface YearMonth {
  y: number;
  m: number; // 1-12
}

export const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;

export const MASK_TEXT = '••••';

export function getCategoriesForType(
  type: RecordType,
  customCategories?: CustomCategories,
): CategoryMeta[] {
  const builtIn = categories[type];
  const custom = customCategories?.[type] ?? [];
  return custom.length > 0 ? [...builtIn, ...custom] : [...builtIn];
}

export function catOf(
  type: RecordType,
  key: string,
  customCategories?: CustomCategories,
): CategoryMeta {
  const builtIn = categories[type];
  const custom = customCategories?.[type] ?? [];
  return (
    builtIn.find(c => c.key === key) ??
    custom.find(c => c.key === key) ??
    builtIn[builtIn.length - 1]
  );
}

export function todayStr(): string {
  return dayjs().format('YYYY-MM-DD');
}

export function currentMonth(): YearMonth {
  const now = dayjs();
  return { y: now.year(), m: now.month() + 1 };
}

export function monthKey(mo: YearMonth): string {
  return `${mo.y}-${String(mo.m).padStart(2, '0')}`;
}

export function monthLabel(mo: YearMonth): string {
  return `${mo.y}年${mo.m}月`;
}

export function daysInMonth(mo: YearMonth): number {
  return dayjs(`${monthKey(mo)}-01`).daysInMonth();
}

export function mondayOfStr(dateStr: string = todayStr()): string {
  const d = dayjs(dateStr);
  const diff = (d.day() + 6) % 7;
  return d.subtract(diff, 'day').format('YYYY-MM-DD');
}

export function addDaysStr(dateStr: string, delta: number): string {
  return dayjs(dateStr).add(delta, 'day').format('YYYY-MM-DD');
}

export function dayLabel(dateStr: string): string {
  const target = dayjs(dateStr);
  const today = dayjs(todayStr());
  const diff = today.diff(target, 'day');
  const prefix = diff === 0 ? '今天 · ' : diff === 1 ? '昨天 · ' : '';
  return `${prefix}${target.month() + 1}月${target.date()}日 ${WEEKDAYS[target.day()]}`;
}

export function greetingText(now: Date = new Date()): string {
  const h = now.getHours();
  const period =
    h < 5
      ? '夜深了'
      : h < 11
        ? '早上好'
        : h < 13
          ? '中午好'
          : h < 18
            ? '下午好'
            : '晚上好';
  return `${period}，记账人`;
}

export function fullTodaySubtitle(now: Date = new Date()): string {
  const d = dayjs(now);
  return `${d.year()}年${d.month() + 1}月${d.date()}日 · ${WEEKDAYS[d.day()]}`;
}

export function sumByType(records: readonly LedgerRecord[], type: RecordType): number {
  let total = 0;
  for (let i = 0; i < records.length; i++) {
    if (records[i].type === type) {
      total += records[i].amount;
    }
  }
  return total;
}

export function monthRecords(
  records: readonly LedgerRecord[],
  mo: YearMonth,
): LedgerRecord[] {
  const key = monthKey(mo);
  return records.filter(r => r.date.startsWith(key));
}

export function rangeRecords(
  records: readonly LedgerRecord[],
  start: string,
  end: string,
): LedgerRecord[] {
  return records.filter(r => r.date >= start && r.date <= end);
}

export function rankByCat(records: readonly LedgerRecord[]): Array<[string, number]> {
  const map = new Map<string, number>();
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    map.set(r.cat, (map.get(r.cat) ?? 0) + r.amount);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}
