import dayjs from 'dayjs';
import type { LedgerRecord, RecordType } from '../types/ledger';

export interface YearMonth {
  y: number;
  m: number; // 1-12
}

export const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;

export const MASK_TEXT = '••••';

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

export function shiftMonth(mo: YearMonth, delta: number): YearMonth {
  const total = mo.y * 12 + mo.m - 1 + delta;
  return {
    y: Math.floor(total / 12),
    m: ((total % 12) + 12) % 12 + 1,
  };
}

export function isFutureMonth(mo: YearMonth, curMo: YearMonth): boolean {
  return mo.y > curMo.y || (mo.y === curMo.y && mo.m > curMo.m);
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
