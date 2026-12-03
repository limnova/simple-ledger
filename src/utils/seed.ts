import type { Budgets, LedgerRecord, RecordType } from '../types/ledger';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

const NOTES = {
  breakfast: ['楼下包子铺', '煎饼果子', '豆浆油条', '便利店早餐'],
  lunch: ['公司楼下午餐', '麻辣烫', '老乡鸡', '牛肉面', '轻食沙拉'],
  dinner: ['和同事聚餐', '海底捞', '烧烤', '家里做饭买菜', '日料放题'],
  coffee: ['瑞幸咖啡', '星巴克拿铁', '蜜雪冰城'],
  transport: ['地铁通勤', '打车回家', '公交', '共享单车月卡'],
  shopping: ['淘宝日用品', '京东买数码配件', '优衣库', '拼多多水果', '山姆采购'],
  fun: ['电影《沙丘 3》', 'Steam 游戏', 'KTV', '视频会员', '剧本杀'],
  medical: ['感冒药', '牙科复查', '维生素'],
  edu: ['极客时间专栏', '买书《置身事内》', '英语口语课'],
  social: ['同事结婚红包', '朋友生日礼物', '给爸妈买礼物'],
  'other-out': ['快递费', '打印资料', '理发'],
  sidejob: ['周末外包结算', '闲鱼卖二手', '稿费'],
} as const;

export const DEFAULT_SEED_BUDGETS: Budgets = {
  total: 350000,
  cats: {
    food: 120000,
    transport: 30000,
    shopping: 60000,
    fun: 30000,
  },
};

/**
 * 与 design/prototype/js/app.js 1:1 对齐的确定性示例账单生成器
 */
export function generateSeedRecords(now: Date = new Date()): LedgerRecord[] {
  const rnd = mulberry32(20261203);
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length)];
  const amt = (min: number, max: number) =>
    Math.round((min + rnd() * (max - min)) / 10) * 10;

  const recs: LedgerRecord[] = [];
  let n = 0;

  const push = (
    y: number,
    m: number,
    d: number,
    type: RecordType,
    cat: string,
    amount: number,
    note: string,
  ) => {
    const date = `${y}-${pad(m)}-${pad(d)}`;
    recs.push({
      id: `seed-${n}`,
      type,
      cat,
      amount,
      date,
      note,
      ts: new Date(y, m - 1, d, 12, 0, n++ % 60).getTime(),
    });
  };

  for (let off = 11; off >= 0; off--) {
    const base = new Date(now.getFullYear(), now.getMonth() - off, 1);
    const y = base.getFullYear();
    const m = base.getMonth() + 1;
    const dim = new Date(y, m, 0).getDate();
    const last = off === 0 ? now.getDate() : dim;

    push(y, m, 1, 'expense', 'housing', 260000, '房租');
    if (last >= 2) {
      push(y, m, 2, 'income', 'sidejob', amt(380000, 460000), '外包项目结算');
    }
    if (last >= 10) {
      push(y, m, 10, 'income', 'salary', 1280000, `${m}月工资`);
    }
    if (last >= 15) {
      push(y, m, 15, 'income', 'invest', amt(20000, 60000), '基金收益');
    }
    if (last >= 20) {
      push(y, m, 20, 'expense', 'edu', amt(6900, 19900), pick(NOTES.edu));
    }
    if (last >= 22 && rnd() < 0.8) {
      push(y, m, 22, 'income', 'bonus', amt(50000, 150000), '项目奖金');
    }

    for (let d = 1; d <= last; d++) {
      const wd = new Date(y, m - 1, d).getDay();
      const weekend = wd === 0 || wd === 6;
      if (rnd() < 0.6) {
        push(y, m, d, 'expense', 'food', amt(500, 1500), pick(NOTES.breakfast));
      }
      if (rnd() < 0.85) {
        push(y, m, d, 'expense', 'food', amt(1500, 3800), pick(NOTES.lunch));
      }
      if (rnd() < 0.7) {
        push(
          y,
          m,
          d,
          'expense',
          'food',
          amt(2000, weekend ? 9800 : 5800),
          pick(NOTES.dinner),
        );
      }
      if (rnd() < 0.3) {
        push(y, m, d, 'expense', 'food', amt(900, 3200), pick(NOTES.coffee));
      }
      if (!weekend && rnd() < 0.8) {
        push(y, m, d, 'expense', 'transport', amt(400, 2600), pick(NOTES.transport));
      }
      if (weekend && rnd() < 0.45) {
        push(y, m, d, 'expense', 'fun', amt(2500, 12800), pick(NOTES.fun));
      }
      if (rnd() < 0.13) {
        push(y, m, d, 'expense', 'shopping', amt(3900, 32900), pick(NOTES.shopping));
      }
      if (rnd() < 0.04) {
        push(y, m, d, 'expense', 'medical', amt(1500, 15800), pick(NOTES.medical));
      }
      if (rnd() < 0.05) {
        push(y, m, d, 'expense', 'social', amt(10000, 60000), pick(NOTES.social));
      }
      if (rnd() < 0.06) {
        push(y, m, d, 'expense', 'other-out', amt(1000, 6800), pick(NOTES['other-out']));
      }
      if (rnd() < 0.06) {
        push(y, m, d, 'income', 'sidejob', amt(20000, 80000), pick(NOTES.sidejob));
      }
    }
  }

  push(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
    'expense',
    'food',
    1600,
    '楼下包子铺',
  );
  return recs;
}
