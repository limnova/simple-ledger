/**
 * 简账（JiZhang）纯设计 Token（v3 定稿）
 * 与 design/SPEC.md、design/tokens.json、design/theme.js 保持 1:1 同步；
 * 分类元数据见 src/domain/categories.ts，预算/热力状态映射见 src/domain/ledger.ts。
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

export const shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#2b2a33',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 12,
    },
    android: { elevation: 2 },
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

export const gestures = {
  swipeActionWidth: 66,
  swipeOpenOffset: 132,
  swipeIntentPx: 12,
  swipeOpenThreshold: 50,
  sheetDismissDy: 90,
  sheetFlickVelocity: 0.5,
} as const;

