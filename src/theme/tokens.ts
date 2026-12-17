/**
 * 简账（JiZhang）主题常量（v3 定稿）
 * 与 design/SPEC.md、design/tokens.json、design/theme.js 保持 1:1 同步
 */

import { Platform } from 'react-native';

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
  income: '#ef5b2e', // 全站唯一收入色（红橙）
  warn: '#e9932f', // 预算 >= 75%
  danger: '#e5484d', // 超支 / 删除 / 负结余
  dangerBg: '#fdecec',
  ok: '#2fa47a', // 预算健康 / 支出下降
  mutedGray: '#8a8794', // 饼图「其他」汇总及中性图标

  heatmap: ['#f1efe9', '#fde7d6', '#f8c6a6', '#ef966c', '#df6d43'] as const,
} as const;

export const spacing = {
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 20,
  s6: 24,
  s8: 32,
  gutter: 16,
} as const;

export const radius = {
  ctrl: 12,
  card: 16,
  dialog: 20,
  overlay: 24,
  pill: 999,
} as const;

export const iconSize = {
  ic1: 16,
  ic2: 20,
  ic3: 24,
  ic4: 32,
  ic5: 44,
} as const;

export const layout = {
  appMaxWidth: 430,
  heroHeight: 196,
  tabbarHeight: 64,
  fabSize: 56,
  avatarSize: 56,
  buttonHeight: 44,
  keypadKeyHeight: 52,
  chipHeight: 32,
  segHeight: 36,
  segLgHeight: 40,
  circSize: 36,
  hitSlop: { top: 4, bottom: 4, left: 4, right: 4 },
} as const;

export const typography = {
  bodyFamily: Platform.select({
    ios: 'PingFang SC',
    android: 'sans-serif',
    default: 'sans-serif',
  }),
  numFamily: {
    regular: 'BarlowSemiCondensed-Regular',
    medium: 'BarlowSemiCondensed-Medium',
    semibold: 'BarlowSemiCondensed-SemiBold',
    bold: 'BarlowSemiCondensed-Bold',
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  text: { cap: 11, sub: 12, body: 14, title: 16, head: 18, greet: 22 },
  numeral: { sm: 14, md: 18, tile: 20, lg: 24, xl: 32, '2xl': 40 },
} as const;

export const textStyles = {
  pageTitle: {
    fontSize: typography.text.greet,
    lineHeight: 32,
    fontWeight: typography.weight.bold,
    color: colors.ink,
  },
  cardTitle: {
    fontSize: typography.text.title,
    lineHeight: 24,
    fontWeight: typography.weight.semibold,
    color: colors.ink,
  },
  label: {
    fontSize: typography.text.body,
    lineHeight: 20,
    fontWeight: typography.weight.medium,
    color: colors.ink2,
  },
  caption: {
    fontSize: typography.text.sub,
    lineHeight: 18,
    fontWeight: typography.weight.regular,
    color: colors.ink2,
  },
} as const;

export const shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#2b2a33',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 12,
    },
    android: { elevation: 1, shadowColor: colors.ink },
    default: {},
  }),
  pop: Platform.select({
    ios: {
      shadowColor: '#2b2a33',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.16,
      shadowRadius: 32,
    },
    android: { elevation: 8 },
    default: {},
  }),
  fab: Platform.select({
    ios: {
      shadowColor: '#f08150',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 16,
    },
    android: { elevation: 6 },
    default: {},
  }),
} as const;

export const motion = {
  dur1: 150,
  dur2: 250,
  dur3: 350,
  ease: [0.32, 0.72, 0.28, 1] as const,
} as const;

export interface CategoryMeta {
  key: string;
  name: string;
  icon: string;
  color: string;
  fill: string;
  isCustom?: boolean;
}

export interface CategoryColorPreset {
  label: string;
  color: string;
  fill: string;
}

/** 命名双色图标色板（供预算横幅、我的菜单等语义图标直接引用，避免硬编码色值或下标） */
export const iconPalettes = {
  coral: { color: '#e2653a', fill: '#ffd9c4' },
  amber: { color: '#e9932f', fill: '#ffe0c2' },
  rose: { color: '#d4548c', fill: '#ffd3e6' },
  blue: { color: '#4a7de0', fill: '#cfe0ff' },
  purple: { color: '#9a6bde', fill: '#e6d9ff' },
  mint: { color: '#2fa47a', fill: '#c9f0dd' },
  teal: { color: '#2aa79b', fill: '#c6ece5' },
  danger: { color: '#e5484d', fill: '#ffd2d3' },
  gray: { color: '#8a8794', fill: '#e8e6ee' },
} as const;

/** 自定义分类可选配色（1:1 复用内置分类色板） */
export const categoryColorPresets: readonly CategoryColorPreset[] = [
  { label: '珊瑚橙', ...iconPalettes.coral },
  { label: '琥珀黄', ...iconPalettes.amber },
  { label: '玫瑰粉', ...iconPalettes.rose },
  { label: '晴空蓝', ...iconPalettes.blue },
  { label: '丁香紫', ...iconPalettes.purple },
  { label: '薄荷绿', ...iconPalettes.mint },
  { label: '湖水青', ...iconPalettes.teal },
  { label: '绯红', ...iconPalettes.danger },
  { label: '雾灰', ...iconPalettes.gray },
];

export const categories: {
  expense: readonly CategoryMeta[];
  income: readonly CategoryMeta[];
} = {
  expense: [
    { key: 'food', name: '餐饮', icon: 'food', color: '#e2653a', fill: '#ffd9c4' },
    { key: 'transport', name: '交通', icon: 'car', color: '#e9932f', fill: '#ffe0c2' },
    { key: 'shopping', name: '购物', icon: 'bag', color: '#d4548c', fill: '#ffd3e6' },
    { key: 'housing', name: '居家', icon: 'house', color: '#4a7de0', fill: '#cfe0ff' },
    { key: 'fun', name: '娱乐', icon: 'gamepad', color: '#9a6bde', fill: '#e6d9ff' },
    { key: 'medical', name: '医疗', icon: 'medical', color: '#2fa47a', fill: '#c9f0dd' },
    { key: 'edu', name: '教育', icon: 'book', color: '#2aa79b', fill: '#c6ece5' },
    { key: 'social', name: '人情', icon: 'gift', color: '#e5484d', fill: '#ffd2d3' },
    { key: 'other-out', name: '其他', icon: 'parcel', color: '#8a8794', fill: '#e8e6ee' },
  ],
  income: [
    { key: 'salary', name: '工资', icon: 'briefcase', color: '#e2653a', fill: '#ffd9c4' },
    { key: 'bonus', name: '奖金', icon: 'medal', color: '#e9932f', fill: '#ffe0c2' },
    { key: 'invest', name: '理财', icon: 'invest', color: '#4a7de0', fill: '#cfe0ff' },
    { key: 'sidejob', name: '兼职', icon: 'clock', color: '#2aa79b', fill: '#c6ece5' },
    { key: 'other-in', name: '其他', icon: 'wallet-plus', color: '#ef5b2e', fill: '#ffd9c9' },
  ],
};

export const gestures = {
  swipeActionWidth: 66,
  swipeOpenOffset: 132,
  swipeIntentPx: 12,
  swipeOpenThreshold: 50,
  sheetDismissDy: 90,
  sheetFlickVelocity: 0.5,
} as const;

export const budgetState = (pct: number): string =>
  pct >= 1 ? colors.danger : pct >= 0.75 ? colors.warn : colors.ok;

export const heatmapLevel = (count: number): 0 | 1 | 2 | 3 | 4 =>
  count <= 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;

export const theme = {
  colors,
  spacing,
  radius,
  iconSize,
  layout,
  typography,
  textStyles,
  shadows,
  motion,
  iconPalettes,
  categoryColorPresets,
  categories,
  gestures,
  budgetState,
  heatmapLevel,
} as const;

export default theme;
