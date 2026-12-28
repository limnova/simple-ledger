import { useLedgerStore } from '../src/store/useLedgerStore';
import type { RecurringRule } from '../src/types/ledger';
import { buildBackupJson, parseBackupJson } from '../src/utils/exportData';
import {
  computeDueRecurringRecords,
  describeRecurringRule,
  doesRuleMatchDate,
} from '../src/utils/recurring';

function makeRule(overrides: Partial<RecurringRule> = {}): RecurringRule {
  return {
    id: 'rr-bus',
    type: 'expense',
    cat: 'transport',
    amount: 400,
    note: '上下班公交',
    frequency: 'workdays',
    startDate: '2026-01-01',
    enabled: true,
    ts: 1,
    ...overrides,
  };
}

describe('recurring rules engine', () => {
  beforeEach(() => {
    useLedgerStore.setState({
      records: [],
      recurringRules: [],
      dayOverrides: {},
    });
  });

  it('matches workdays with statutory holidays, lieu workdays, and manual overrides', () => {
    const rule = makeRule({ frequency: 'workdays', startDate: '2026-01-01' });

    // 2026-01-01..03 New Year holiday -> false
    expect(doesRuleMatchDate(rule, '2026-01-01')).toBe(false);
    expect(doesRuleMatchDate(rule, '2026-01-02')).toBe(false);
    expect(doesRuleMatchDate(rule, '2026-01-03')).toBe(false);

    // 2026-01-04 Sunday adjusted workday -> true
    expect(doesRuleMatchDate(rule, '2026-01-04')).toBe(true);
    // 2026-01-05 normal Monday -> true
    expect(doesRuleMatchDate(rule, '2026-01-05')).toBe(true);
    // 2026-01-05 manually marked as rest (leave) -> false
    expect(doesRuleMatchDate(rule, '2026-01-05', { '2026-01-05': 'rest' })).toBe(
      false,
    );
  });

  it('matches daily, restdays, weekly, and monthly (with month-end clamping)', () => {
    expect(doesRuleMatchDate(makeRule({ frequency: 'daily' }), '2026-01-01')).toBe(
      true,
    );
    expect(
      doesRuleMatchDate(makeRule({ frequency: 'restdays' }), '2026-01-01'),
    ).toBe(true);
    expect(
      doesRuleMatchDate(makeRule({ frequency: 'restdays' }), '2026-01-04'),
    ).toBe(false);

    const weekly = makeRule({ frequency: 'weekly', weekdays: [1, 3, 5] });
    expect(doesRuleMatchDate(weekly, '2026-01-05')).toBe(true); // Monday
    expect(doesRuleMatchDate(weekly, '2026-01-06')).toBe(false); // Tuesday

    const monthly = makeRule({ frequency: 'monthly', dayOfMonth: 31 });
    expect(doesRuleMatchDate(monthly, '2026-02-28')).toBe(true);
    expect(doesRuleMatchDate(monthly, '2026-02-27')).toBe(false);
    expect(doesRuleMatchDate(monthly, '2026-03-31')).toBe(true);
  });

  it('generates workday commute records and supports overriding one day (bus -> taxi) without duplicating', () => {
    const store = useLedgerStore.getState();
    const rule = store.addRecurringRule({
      type: 'expense',
      cat: 'transport',
      amount: 400,
      note: '上下班公交',
      frequency: 'workdays',
      startDate: '2026-01-01',
      enabled: true,
    });

    // Sync up to 2026-01-05: Jan 1-3 holiday, Jan 4 lieu workday, Jan 5 Monday -> 2 records
    const added1 = useLedgerStore.getState().syncRecurringRecords('2026-01-05');
    expect(added1).toBe(2);

    const jan5Rec = useLedgerStore
      .getState()
      .records.find(r => r.date === '2026-01-05');
    expect(jan5Rec).toBeDefined();
    expect(jan5Rec?.amount).toBe(400);
    expect(jan5Rec?.recurringRuleId).toBe(rule.id);

    // On Jan 5, user took a taxi instead -> edit that single day to ¥35
    useLedgerStore.getState().updateRecord(jan5Rec!.id, {
      amount: 3500,
      note: '打车上班',
    });

    // Re-syncing Jan 5 must NOT duplicate or overwrite the taxi record
    const addedAgain = useLedgerStore
      .getState()
      .syncRecurringRecords('2026-01-05');
    expect(addedAgain).toBe(0);
    const afterJan5 = useLedgerStore
      .getState()
      .records.filter(r => r.date === '2026-01-05');
    expect(afterJan5).toHaveLength(1);
    expect(afterJan5[0].amount).toBe(3500);

    // Next workday Jan 6 automatically logs fixed ¥4 bus again
    const addedNext = useLedgerStore
      .getState()
      .syncRecurringRecords('2026-01-06');
    expect(addedNext).toBe(1);
    const jan6Rec = useLedgerStore
      .getState()
      .records.find(r => r.date === '2026-01-06');
    expect(jan6Rec?.amount).toBe(400);
    expect(jan6Rec?.note).toBe('上下班公交');

    // Deleting Jan 6 record does NOT cause it to regenerate on re-sync
    useLedgerStore.getState().deleteRecord(jan6Rec!.id);
    expect(useLedgerStore.getState().syncRecurringRecords('2026-01-06')).toBe(0);
    expect(
      useLedgerStore.getState().records.find(r => r.date === '2026-01-06'),
    ).toBeUndefined();
  });

  it('describes rules clearly and preserves rules in backup JSON roundtrip', () => {
    const rule = makeRule({ frequency: 'weekly', weekdays: [5, 1, 3] });
    expect(describeRecurringRule(rule)).toBe('每周一、三、五');

    const { newRecords } = computeDueRecurringRecords(
      [makeRule({ startDate: '2026-01-05' })],
      '2026-01-05',
      undefined,
      [],
    );
    expect(newRecords).toHaveLength(1);

    useLedgerStore.getState().addRecurringRule({
      type: 'expense',
      cat: 'food',
      amount: 1200,
      note: '早餐',
      frequency: 'daily',
      startDate: '2026-01-05',
      enabled: true,
    });
    const json = buildBackupJson(useLedgerStore.getState());
    const parsed = parseBackupJson(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.recurringRules).toHaveLength(1);
      expect(parsed.data.recurringRules?.[0].note).toBe('早餐');
    }
  });
});
