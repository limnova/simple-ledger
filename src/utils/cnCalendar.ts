import dayjs from 'dayjs';
import type { DayOverride, DayOverrides } from '../types/ledger';
import { daysInMonth, monthKey, type YearMonth } from './ledger';

export type DayKind = 'workday' | 'weekend' | 'holiday' | 'lieu';

export interface CalendarDayInfo {
  date: string;
  day: number;
  /** 0 = 周日, 1 = 周一, ..., 6 = 周六 */
  weekday: number;
  /** 按中国法定节假日与自然周末推导的基础日期类型 */
  baseKind: DayKind;
  /** 叠加用户手动覆写后的最终「是否工作日」，供周期自动记账直接使用 */
  effectiveIsWorkday: boolean;
  /** 日历格子角标：法定节假日/手动休为「休」，调休补班/手动班为「班」 */
  badge: '休' | '班' | null;
  /** 法定节假日简称（如 元旦/春节/清明/劳动/端午/中秋/国庆） */
  holidayName?: string;
  /** 用户手动覆写状态 */
  override?: DayOverride;
}

export interface MonthDayTypeCounts {
  workdays: number;
  restDays: number;
  holidays: number;
  lieuDays: number;
}

interface HolidayRange {
  start: string;
  end: string;
  name: string;
}

/**
 * 中国国务院办公厅公布的 2025–2027 年法定节假日放假安排（纯离线数据源）。
 * 日期格式均为 YYYY-MM-DD（闭区间）。
 */
const HOLIDAY_RANGES: readonly HolidayRange[] = [
  // 2025 年
  { start: '2025-01-01', end: '2025-01-01', name: '元旦' },
  { start: '2025-01-28', end: '2025-02-04', name: '春节' },
  { start: '2025-04-04', end: '2025-04-06', name: '清明' },
  { start: '2025-05-01', end: '2025-05-05', name: '劳动' },
  { start: '2025-05-31', end: '2025-06-02', name: '端午' },
  { start: '2025-10-01', end: '2025-10-08', name: '国庆' },

  // 2026 年（国办发明电〔2025〕7号）
  { start: '2026-01-01', end: '2026-01-03', name: '元旦' },
  { start: '2026-02-15', end: '2026-02-23', name: '春节' },
  { start: '2026-04-04', end: '2026-04-06', name: '清明' },
  { start: '2026-05-01', end: '2026-05-05', name: '劳动' },
  { start: '2026-06-19', end: '2026-06-21', name: '端午' },
  { start: '2026-09-25', end: '2026-09-27', name: '中秋' },
  { start: '2026-10-01', end: '2026-10-07', name: '国庆' },

  // 2027 年（国办发明电〔2026〕10号）
  { start: '2027-01-01', end: '2027-01-03', name: '元旦' },
  { start: '2027-02-05', end: '2027-02-13', name: '春节' },
  { start: '2027-04-03', end: '2027-04-05', name: '清明' },
  { start: '2027-05-01', end: '2027-05-05', name: '劳动' },
  { start: '2027-06-09', end: '2027-06-09', name: '端午' },
  { start: '2027-09-15', end: '2027-09-15', name: '中秋' },
  { start: '2027-10-01', end: '2027-10-07', name: '国庆' },
];

/**
 * 2025–2027 年国务院调休补班日（原本为周末但需正常上班）。
 */
const LIEU_WORKDAYS = new Set<string>([
  // 2025 年
  '2025-01-26',
  '2025-02-08',
  '2025-04-27',
  '2025-09-28',
  '2025-10-11',

  // 2026 年
  '2026-01-04',
  '2026-02-14',
  '2026-02-28',
  '2026-05-09',
  '2026-09-20',
  '2026-10-10',

  // 2027 年
  '2027-01-31',
  '2027-02-14',
  '2027-05-08',
  '2027-09-26',
  '2027-10-09',
]);

function buildHolidayMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (let i = 0; i < HOLIDAY_RANGES.length; i++) {
    const range = HOLIDAY_RANGES[i];
    let cursor = dayjs(range.start);
    const end = dayjs(range.end);
    while (!cursor.isAfter(end, 'day')) {
      map.set(cursor.format('YYYY-MM-DD'), range.name);
      cursor = cursor.add(1, 'day');
    }
  }
  return map;
}

const HOLIDAY_MAP = buildHolidayMap();

export const CALENDAR_WEEKDAY_HEADERS = [
  '一',
  '二',
  '三',
  '四',
  '五',
  '六',
  '日',
] as const;

export function getCalendarDayInfo(
  dateStr: string,
  overrides?: DayOverrides,
): CalendarDayInfo {
  const d = dayjs(dateStr);
  const weekday = d.day();
  const day = d.date();
  const holidayName = HOLIDAY_MAP.get(dateStr);

  let baseKind: DayKind;
  if (holidayName) {
    baseKind = 'holiday';
  } else if (LIEU_WORKDAYS.has(dateStr)) {
    baseKind = 'lieu';
  } else if (weekday === 0 || weekday === 6) {
    baseKind = 'weekend';
  } else {
    baseKind = 'workday';
  }

  const override = overrides?.[dateStr];
  let effectiveIsWorkday: boolean;
  let badge: '休' | '班' | null;

  if (override === 'rest') {
    effectiveIsWorkday = false;
    badge = '休';
  } else if (override === 'workday') {
    effectiveIsWorkday = true;
    badge = '班';
  } else if (baseKind === 'holiday') {
    effectiveIsWorkday = false;
    badge = '休';
  } else if (baseKind === 'lieu') {
    effectiveIsWorkday = true;
    badge = '班';
  } else {
    effectiveIsWorkday = baseKind === 'workday';
    badge = null;
  }

  return {
    date: dateStr,
    day,
    weekday,
    baseKind,
    effectiveIsWorkday,
    badge,
    holidayName,
    override,
  };
}

export function isWorkday(dateStr: string, overrides?: DayOverrides): boolean {
  return getCalendarDayInfo(dateStr, overrides).effectiveIsWorkday;
}

export function describeDayKind(info: CalendarDayInfo): string {
  if (info.override === 'rest') {
    return '手动标为休息日';
  }
  if (info.override === 'workday') {
    return '手动标为工作日';
  }
  switch (info.baseKind) {
    case 'holiday':
      return info.holidayName ? `法定节假日 · ${info.holidayName}` : '法定节假日';
    case 'lieu':
      return '调休补班 · 工作日';
    case 'weekend':
      return '周末 · 休息日';
    case 'workday':
      return '工作日';
  }
}

/**
 * 构建按周一开始（一～日）排列的月历二维网格，前后补 null 对齐 7 列。
 */
export function buildMonthCalendarGrid(
  mo: YearMonth,
  overrides?: DayOverrides,
): (CalendarDayInfo | null)[][] {
  const totalDays = daysInMonth(mo);
  const prefix = monthKey(mo);
  const firstWeekday = dayjs(`${prefix}-01`).day();
  const leadingEmpty = (firstWeekday + 6) % 7;

  const cells: (CalendarDayInfo | null)[] = [];
  for (let i = 0; i < leadingEmpty; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day++) {
    const dateStr = `${prefix}-${String(day).padStart(2, '0')}`;
    cells.push(getCalendarDayInfo(dateStr, overrides));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const weeks: (CalendarDayInfo | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

export function countMonthDayTypes(
  mo: YearMonth,
  overrides?: DayOverrides,
): MonthDayTypeCounts {
  const totalDays = daysInMonth(mo);
  const prefix = monthKey(mo);
  let workdays = 0;
  let restDays = 0;
  let holidays = 0;
  let lieuDays = 0;

  for (let day = 1; day <= totalDays; day++) {
    const dateStr = `${prefix}-${String(day).padStart(2, '0')}`;
    const info = getCalendarDayInfo(dateStr, overrides);
    if (info.effectiveIsWorkday) {
      workdays += 1;
    } else {
      restDays += 1;
    }
    if (info.baseKind === 'holiday') {
      holidays += 1;
    } else if (info.baseKind === 'lieu') {
      lieuDays += 1;
    }
  }

  return { workdays, restDays, holidays, lieuDays };
}
