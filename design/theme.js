/**
 * 简账（JiZhang）主题常量与设计交接（v3 定稿）
 * 来源：design/SPEC.md + design/tokens.json + design/prototype/
 * 说明：React Native / Web 均可直接引入；分类图标与 UI 图标 SVG 路径复用 design/prototype/js/icons.js
 */

export const colors = {
  bg: '#f6f3ee',
  bgDeep: '#efe9df',
  card: '#ffffff',
  scrim: 'rgba(30, 25, 20, 0.45)',

  ink: '#2b2a33',
  ink2: '#5d5a68',
  ink3: '#7e7a89',
  markForest: '#244d3b',
  markPine: '#0b3529',
  markChampagne: '#f3dcb3',
  markBrass: '#b59656',

  line: '#f0ede7',
  line2: '#eae5db',
  line3: '#d4cec1',
  fill: '#f4f1ea',
  fillSoft: '#faf8f4',
  track: '#f1efe9',

  coral: '#e2653a',
  coralDeep: '#d4552c',
  peach1: '#ffb38a',
  peach2: '#f08150',
  peachBg: '#fdeee2',

  expense: '#16a394', // 全站唯一支出色（青绿）
  income: '#ef5b2e',  // 全站唯一收入色（红橙）
  warn: '#e9932f',    // 预算 >= 75%
  danger: '#e5484d',  // 超支 / 删除 / 负结余
  dangerBg: '#fdecec',
  ok: '#2fa47a',      // 预算健康 / 支出下降

  heatmap: ['#f1efe9', '#fde7d6', '#f8c6a6', '#ef966c', '#df6d43'],
};

export const spacing = {
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 20,
  s6: 24,
  s8: 32,
  gutter: 16,
};

export const radius = {
  ctrl: 12,
  card: 16,
  dialog: 20,
  overlay: 24,
  pill: 999,
};

export const iconSize = {
  ic1: 16,
  ic2: 20,
  ic3: 24,
  ic4: 32,
  ic5: 44,
};

export const layout = {
  appMaxWidth: 430,
  heroHeight: 196,
  tabbarHeight: 64,
  fabSize: 56,
  buttonHeight: 44,
  keypadKeyHeight: 52,
  chipHeight: 32,
  segHeight: 36,
  segLgHeight: 40,
  circSize: 36,
  hitSlop: { top: 4, bottom: 4, left: 4, right: 4 }, // 36px 圆钮补足 44pt 触控热区
};

export const typography = {
  bodyFamily: 'Noto Sans SC',
  numFamily: 'Barlow Semi Condensed',
  tabularNums: true,
  weight: { regular: '400', medium: '500', semibold: '600', bold: '700' },
  text: { cap: 11, sub: 12, body: 14, title: 16, head: 18, greet: 22 },
  numeral: { sm: 14, md: 18, tile: 20, lg: 24, xl: 32, '2xl': 40 },
};

export const motion = {
  dur1: 150,
  dur2: 250,
  dur3: 350,
  ease: [0.32, 0.72, 0.28, 1],
  respectReducedMotion: true,
};

/** 分类定义：icon 对应 design/prototype/js/icons.js 中的 CAT_ICONS 键名 */
export const categories = {
  expense: [
    { key: 'food',      name: '餐饮', icon: 'food',        color: '#e2653a', fill: '#ffd9c4' },
    { key: 'transport', name: '交通', icon: 'car',         color: '#e9932f', fill: '#ffe0c2' },
    { key: 'shopping',  name: '购物', icon: 'bag',         color: '#d4548c', fill: '#ffd3e6' },
    { key: 'housing',   name: '居家', icon: 'house',       color: '#4a7de0', fill: '#cfe0ff' },
    { key: 'fun',       name: '娱乐', icon: 'gamepad',     color: '#9a6bde', fill: '#e6d9ff' },
    { key: 'medical',   name: '医疗', icon: 'medical',     color: '#2fa47a', fill: '#c9f0dd' },
    { key: 'edu',       name: '教育', icon: 'book',        color: '#2aa79b', fill: '#c6ece5' },
    { key: 'social',    name: '人情', icon: 'gift',        color: '#e5484d', fill: '#ffd2d3' },
    { key: 'other-out', name: '其他', icon: 'parcel',      color: '#8a8794', fill: '#e8e6ee' },
  ],
  income: [
    { key: 'salary',    name: '工资', icon: 'briefcase',   color: '#e2653a', fill: '#ffd9c4' },
    { key: 'bonus',     name: '奖金', icon: 'medal',       color: '#e9932f', fill: '#ffe0c2' },
    { key: 'invest',    name: '理财', icon: 'invest',      color: '#4a7de0', fill: '#cfe0ff' },
    { key: 'sidejob',   name: '兼职', icon: 'clock',       color: '#2aa79b', fill: '#c6ece5' },
    { key: 'other-in',  name: '其他', icon: 'wallet-plus', color: '#ef5b2e', fill: '#ffd9c9' },
  ],
};

/** 交互手势阈值（原型实测参数） */
export const gestures = {
  swipeActionWidth: 66,
  swipeOpenOffset: 132,
  swipeIntentPx: 12,
  swipeOpenThreshold: 50,
  sheetDismissDy: 90,
  sheetFlickVelocity: 0.5,
};

/** 预算进度阈值色 */
export const budgetState = (pct) =>
  pct >= 1 ? colors.danger : pct >= 0.75 ? colors.warn : colors.ok;

/** 热力图强度分档（0~4） */
export const heatmapLevel = (count) =>
  count <= 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;

export const theme = {
  colors,
  spacing,
  radius,
  iconSize,
  layout,
  typography,
  motion,
  categories,
  gestures,
  budgetState,
  heatmapLevel,
};

export default theme;
