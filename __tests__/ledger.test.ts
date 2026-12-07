import { budgetState, colors, heatmapLevel } from '../src/theme/tokens';
import { fmtMoney, fmtShort } from '../src/utils/format';
import { catOf, getCategoriesForType, rankByCat, sumByType } from '../src/utils/ledger';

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
});
