/**
 * 分类领域数据与查找逻辑
 * 内置分类元数据、自定义分类配色与分类解析都收敛在这里；
 * theme/tokens.ts 只保留纯设计 Token。
 */

import type {
  CategoryColorPreset,
  CategoryMeta,
  CustomCategories,
  RecordType,
} from '../types/ledger';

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

/** 自定义分类可选配色（1:1 复用内置分类色板） */
export const categoryColorPresets: readonly CategoryColorPreset[] = [
  { color: '#e2653a', fill: '#ffd9c4' },
  { color: '#e9932f', fill: '#ffe0c2' },
  { color: '#d4548c', fill: '#ffd3e6' },
  { color: '#4a7de0', fill: '#cfe0ff' },
  { color: '#9a6bde', fill: '#e6d9ff' },
  { color: '#2fa47a', fill: '#c9f0dd' },
  { color: '#2aa79b', fill: '#c6ece5' },
  { color: '#e5484d', fill: '#ffd2d3' },
  { color: '#8a8794', fill: '#e8e6ee' },
];

export function getCategoriesForType(
  type: RecordType,
  customCategories?: CustomCategories,
): CategoryMeta[] {
  const builtIn = categories[type];
  const custom = customCategories?.[type] ?? [];
  return custom.length > 0 ? [...builtIn, ...custom] : [...builtIn];
}

export function catOf(
  type: RecordType,
  key: string,
  customCategories?: CustomCategories,
): CategoryMeta {
  const builtIn = categories[type];
  const custom = customCategories?.[type] ?? [];
  return (
    builtIn.find(c => c.key === key) ??
    custom.find(c => c.key === key) ??
    builtIn[builtIn.length - 1]
  );
}
