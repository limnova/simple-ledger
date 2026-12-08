import { catOf, getCategoriesForType } from '../src/domain/categories';
import { budgetState, heatmapLevel } from '../src/domain/ledger';
import { stepRecordsMonth } from '../src/screens/records/useRecordsList';
import { stepReportPeriod } from '../src/screens/reports/useReportData';
import { colors } from '../src/theme/tokens';
import { fmtMoney, fmtShort } from '../src/utils/format';
import {
  isFutureMonth,
  rankByCat,
  shiftMonth,
  sumByType,
} from '../src/utils/ledger';

describe('简账格式化与核心计算', () => {
  test('fmtMoney 正确格式化分金额（含千分位与负数）', () => {
    expect(fmtMoney(0)).toBe('0.00');
    expect(fmtMoney(1600)).toBe('16.00');
    expect(fmtMoney(1280050)).toBe('12,800.50');
    expect(fmtMoney(-35099)).toBe('-350.99');
  });

  test('fmtShort 满足 SPEC §6 紧凑金额规则', () => {
    expect(fmtShort(0)).toBe('0');
    expect(fmtShort(68780)).toBe('687.80');
    expect(fmtShort(350000)).toBe('3,500');
    expect(fmtShort(7710000)).toBe('7.71万');
    expect(fmtShort(1000000)).toBe('1万');
    expect(fmtShort(1500000)).toBe('1.5万');
  });

  test('自定义分类查询与列表拼接正确', () => {
    const custom = {
      expense: [
        { key: 'custom-coffee', name: '咖啡', icon: 'food', color: '#e2653a', fill: '#ffd9c4', isCustom: true },
      ],
      income: [],
    };
    expect(catOf('expense', 'custom-coffee', custom).name).toBe('咖啡');
    expect(getCategoriesForType('expense', custom).some(c => c.key === 'custom-coffee')).toBe(true);
  });

  test('预算阈值色与热力图分档与设计规范一致', () => {
    expect(budgetState(0.5)).toBe(colors.ok);
    expect(budgetState(0.75)).toBe(colors.warn);
    expect(budgetState(1.0)).toBe(colors.danger);

    expect(heatmapLevel(0)).toBe(0);
    expect(heatmapLevel(1)).toBe(1);
    expect(heatmapLevel(2)).toBe(2);
    expect(heatmapLevel(3)).toBe(3);
    expect(heatmapLevel(4)).toBe(3);
    expect(heatmapLevel(5)).toBe(4);
  });

  test('分类查询、收支汇总与分类排行正确', () => {
    expect(catOf('expense', 'food').name).toBe('餐饮');
    expect(catOf('expense', 'unknown').key).toBe('other-out');
    expect(catOf('income', 'salary').name).toBe('工资');

    const sample = [
      { id: '1', type: 'expense' as const, cat: 'food', amount: 2500, date: '2026-12-03', note: '', ts: 1 },
      { id: '2', type: 'expense' as const, cat: 'transport', amount: 800, date: '2026-12-03', note: '', ts: 2 },
      { id: '3', type: 'expense' as const, cat: 'food', amount: 1500, date: '2026-12-03', note: '', ts: 3 },
      { id: '4', type: 'income' as const, cat: 'salary', amount: 1280000, date: '2026-12-03', note: '', ts: 4 },
    ];
    expect(sumByType(sample, 'expense')).toBe(4800);
    expect(sumByType(sample, 'income')).toBe(1280000);
    expect(rankByCat(sample.filter(r => r.type === 'expense'))).toEqual([
      ['food', 4000],
      ['transport', 800],
    ]);
  });

  test('月份步进正确跨年，并拒绝未来月份', () => {
    expect(shiftMonth({ y: 2026, m: 1 }, -1)).toEqual({ y: 2025, m: 12 });
    expect(shiftMonth({ y: 2026, m: 12 }, 1)).toEqual({ y: 2027, m: 1 });
    expect(shiftMonth({ y: 2026, m: 6 }, 0)).toEqual({ y: 2026, m: 6 });

    expect(isFutureMonth({ y: 2027, m: 1 }, { y: 2026, m: 12 })).toBe(true);
    expect(isFutureMonth({ y: 2026, m: 12 }, { y: 2026, m: 12 })).toBe(false);

    const curMo = { y: 2026, m: 12 };
    expect(stepRecordsMonth({ y: 2026, m: 11 }, 1, curMo)).toEqual({
      ok: true,
      month: { y: 2026, m: 12 },
    });
    expect(stepRecordsMonth(curMo, 1, curMo)).toEqual({
      ok: false,
      message: '还没到这个月哦',
    });
  });

  test('报表月报模式跨年回退', () => {
    expect(
      stepReportPeriod({
        mode: 'month',
        weekStart: '',
        month: { y: 2026, m: 1 },
        year: 2026,
        delta: -1,
        today: '2026-12-08',
        curMo: { y: 2026, m: 12 },
        curYear: 2026,
      }),
    ).toEqual({ ok: true, kind: 'month', month: { y: 2025, m: 12 } });
  });
});
