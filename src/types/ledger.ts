import type { CategoryMeta } from '../theme/tokens';

export type RecordType = 'expense' | 'income';

export interface CustomCategories {
  expense: CategoryMeta[];
  income: CategoryMeta[];
}

export interface LedgerRecord {
  id: string;
  type: RecordType;
  cat: string;
  /** 金额，单位为分（整数） */
  amount: number;
  /** 日期，格式 YYYY-MM-DD */
  date: string;
  note: string;
  /** 创建/更新时间戳（毫秒） */
  ts: number;
  /** 由固定账单规则自动生成时记录来源规则 ID */
  recurringRuleId?: string;
}

export type RecurringFrequency =
  | 'daily'
  | 'workdays'
  | 'restdays'
  | 'weekly'
  | 'monthly';

export interface RecurringRule {
  id: string;
  type: RecordType;
  cat: string;
  /** 固定金额，单位为分（整数） */
  amount: number;
  note: string;
  frequency: RecurringFrequency;
  /** frequency === 'weekly' 时生效，0=周日 .. 6=周六 */
  weekdays?: number[];
  /** frequency === 'monthly' 时生效，1..31 */
  dayOfMonth?: number;
  /** 生效起始日期 YYYY-MM-DD */
  startDate: string;
  enabled: boolean;
  /** 已完成自动入账检查的最近日期 YYYY-MM-DD */
  lastGeneratedDate?: string;
  ts: number;
}

export interface Budgets {
  /** 月度总预算，单位为分（0 表示未设置） */
  total: number;
  /** 分类预算，key 为分类标识，值为分 */
  cats: Record<string, number>;
}

export type DayOverride = 'workday' | 'rest';

export type DayOverrides = Record<string, DayOverride>;

export interface LedgerPersistedState {
  records: LedgerRecord[];
  budgets: Budgets;
  privacy: boolean;
  customCategories: CustomCategories;
  /** 手动覆写某天的休/班状态（key 为 YYYY-MM-DD） */
  dayOverrides?: DayOverrides;
  /** 周期/固定账单规则 */
  recurringRules?: RecurringRule[];
}
