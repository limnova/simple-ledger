/**
 * 账本领域的状态映射（预算颜色、热力图档位）
 * 与 theme/tokens.ts 的纯设计 Token 分开维护。
 */

import { colors } from '../theme/tokens';

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

export const budgetState = (pct: number): string =>
  pct >= 1 ? colors.danger : pct >= 0.75 ? colors.warn : colors.ok;

export const heatmapLevel = (count: number): HeatmapLevel =>
  count <= 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;
