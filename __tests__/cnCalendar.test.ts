import { fmtCalendarAmount } from '../src/screens/records/useRecordsCalendar';
import { useLedgerStore } from '../src/store/useLedgerStore';
import {
  buildMonthCalendarGrid,
  countMonthDayTypes,
  describeDayKind,
  getCalendarDayInfo,
  isWorkday,
} from '../src/utils/cnCalendar';
import { buildBackupJson, parseBackupJson } from '../src/utils/exportData';

describe('cnCalendar', () => {
  it('identifies 2026 statutory holidays, lieu workdays, weekends, and workdays', () => {
    const newYear = getCalendarDayInfo('2026-01-01');
    expect(newYear.baseKind).toBe('holiday');
    expect(newYear.effectiveIsWorkday).toBe(false);
    expect(newYear.badge).toBe('休');
    expect(newYear.holidayName).toBe('元旦');

    // 2026-01-04 is Sunday but adjusted workday
    const lieuDay = getCalendarDayInfo('2026-01-04');
    expect(lieuDay.baseKind).toBe('lieu');
    expect(lieuDay.effectiveIsWorkday).toBe(true);
    expect(lieuDay.badge).toBe('班');
    expect(isWorkday('2026-01-04')).toBe(true);

    // 2026-01-10 is normal Saturday
    const weekend = getCalendarDayInfo('2026-01-10');
    expect(weekend.baseKind).toBe('weekend');
    expect(weekend.effectiveIsWorkday).toBe(false);
    expect(weekend.badge).toBeNull();

    // 2026-01-05 is normal Monday
    const workday = getCalendarDayInfo('2026-01-05');
    expect(workday.baseKind).toBe('workday');
    expect(workday.effectiveIsWorkday).toBe(true);
    expect(workday.badge).toBeNull();
  });

  it('identifies 2027 Spring Festival and adjusted workdays', () => {
    expect(getCalendarDayInfo('2027-02-05').holidayName).toBe('春节');
    expect(isWorkday('2027-02-05')).toBe(false);
    expect(getCalendarDayInfo('2027-01-31').baseKind).toBe('lieu');
    expect(isWorkday('2027-01-31')).toBe(true);
  });

  it('applies manual day overrides on top of statutory rules', () => {
    const overrides = {
      '2026-12-28': 'rest' as const, // Monday marked as rest (e.g. leave)
      '2026-12-27': 'workday' as const, // Sunday marked as workday
    };

    const customRest = getCalendarDayInfo('2026-12-28', overrides);
    expect(customRest.baseKind).toBe('workday');
    expect(customRest.effectiveIsWorkday).toBe(false);
    expect(customRest.badge).toBe('休');
    expect(customRest.override).toBe('rest');
    expect(describeDayKind(customRest)).toBe('手动标为休息日');

    const customWork = getCalendarDayInfo('2026-12-27', overrides);
    expect(customWork.baseKind).toBe('weekend');
    expect(customWork.effectiveIsWorkday).toBe(true);
    expect(customWork.badge).toBe('班');
    expect(describeDayKind(customWork)).toBe('手动标为工作日');
  });

  it('builds 7-column Monday-first month grid and counts day types accurately', () => {
    const grid = buildMonthCalendarGrid({ y: 2026, m: 10 });
    expect(grid.length).toBeGreaterThanOrEqual(4);
    grid.forEach(week => expect(week).toHaveLength(7));

    // 2026-10-01 is Thursday -> 3 leading nulls (Mon, Tue, Wed)
    expect(grid[0][0]).toBeNull();
    expect(grid[0][1]).toBeNull();
    expect(grid[0][2]).toBeNull();
    expect(grid[0][3]?.date).toBe('2026-10-01');

    const counts = countMonthDayTypes({ y: 2026, m: 10 });
    expect(counts.workdays + counts.restDays).toBe(31);
    expect(counts.holidays).toBe(7); // Oct 1-7
    expect(counts.lieuDays).toBe(1); // Oct 10
  });

  it('formats compact calendar cell amounts cleanly', () => {
    expect(fmtCalendarAmount(3000)).toBe('30');
    expect(fmtCalendarAmount(1250)).toBe('12.5');
    expect(fmtCalendarAmount(125000)).toBe('1250');
    expect(fmtCalendarAmount(1250000)).toBe('1.3万');
  });

  it('persists dayOverrides in store and backup JSON roundtrip', () => {
    const store = useLedgerStore.getState();
    store.setDayOverride('2026-12-28', 'rest');
    expect(useLedgerStore.getState().dayOverrides['2026-12-28']).toBe('rest');

    const json = buildBackupJson(useLedgerStore.getState());
    const parsed = parseBackupJson(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.dayOverrides).toEqual({ '2026-12-28': 'rest' });
    }

    store.setDayOverride('2026-12-28', null);
    expect(useLedgerStore.getState().dayOverrides['2026-12-28']).toBeUndefined();
  });
});
