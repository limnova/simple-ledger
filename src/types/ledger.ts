export type RecordType = 'expense' | 'income';

export interface CategoryMeta {
  key: string;
  name: string;
  icon: string;
  color: string;
  fill: string;
  isCustom?: boolean;
}

export interface CategoryColorPreset {
  color: string;
  fill: string;
}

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
}

export interface Budgets {
  /** 月度总预算，单位为分（0 表示未设置） */
  total: number;
  /** 分类预算，key 为分类标识，值为分 */
  cats: Record<string, number>;
}

export interface LedgerPersistedState {
  records: LedgerRecord[];
  budgets: Budgets;
  privacy: boolean;
  customCategories: CustomCategories;
}
