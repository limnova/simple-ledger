import { CachesDirectoryPath, writeFile } from '@dr.pogodin/react-native-fs';
import Share from 'react-native-share';
import type { CategoryMeta } from '../theme/tokens';
import type {
  CustomCategories,
  DayOverrides,
  LedgerPersistedState,
  LedgerRecord,
  RecordType,
  RecurringRule,
} from '../types/ledger';
import { catOf, compareRecordsByDateAsc, todayStr } from './ledger';

export const BACKUP_FORMAT = 'jizhang-backup';
export const BACKUP_SCHEMA_VERSION = 1;

export interface BackupEnvelope {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  data: LedgerPersistedState;
}

export type ParseBackupResult =
  | { ok: true; data: LedgerPersistedState; exportedAt?: string }
  | { ok: false; error: string };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidRecordType(v: unknown): v is RecordType {
  return v === 'expense' || v === 'income';
}

function sanitizeCategoryMeta(raw: unknown): CategoryMeta | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.key !== 'string' ||
    !obj.key.trim() ||
    typeof obj.name !== 'string' ||
    !obj.name.trim() ||
    typeof obj.icon !== 'string' ||
    !obj.icon.trim() ||
    typeof obj.color !== 'string' ||
    typeof obj.fill !== 'string'
  ) {
    return null;
  }
  return {
    key: obj.key.trim(),
    name: obj.name.trim(),
    icon: obj.icon.trim(),
    color: obj.color,
    fill: obj.fill,
    isCustom: true,
  };
}

function sanitizeRecord(raw: unknown): LedgerRecord | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    !obj.id.trim() ||
    !isValidRecordType(obj.type) ||
    typeof obj.cat !== 'string' ||
    !obj.cat.trim() ||
    typeof obj.amount !== 'number' ||
    !Number.isFinite(obj.amount) ||
    obj.amount <= 0 ||
    typeof obj.date !== 'string' ||
    !DATE_RE.test(obj.date)
  ) {
    return null;
  }
  const amountCents = Math.round(obj.amount);
  const ts =
    typeof obj.ts === 'number' && Number.isFinite(obj.ts) ? obj.ts : Date.now();
  return {
    id: obj.id.trim(),
    type: obj.type,
    cat: obj.cat.trim(),
    amount: amountCents,
    date: obj.date,
    note: typeof obj.note === 'string' ? obj.note : '',
    ts,
    ...(typeof obj.recurringRuleId === 'string' && obj.recurringRuleId.trim()
      ? { recurringRuleId: obj.recurringRuleId.trim() }
      : {}),
  };
}

function sanitizeBackupRecurringRule(raw: unknown): RecurringRule | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    !obj.id.trim() ||
    !isValidRecordType(obj.type) ||
    typeof obj.cat !== 'string' ||
    !obj.cat.trim() ||
    typeof obj.amount !== 'number' ||
    !Number.isFinite(obj.amount) ||
    obj.amount <= 0 ||
    typeof obj.startDate !== 'string' ||
    !DATE_RE.test(obj.startDate) ||
    (obj.frequency !== 'daily' &&
      obj.frequency !== 'workdays' &&
      obj.frequency !== 'restdays' &&
      obj.frequency !== 'weekly' &&
      obj.frequency !== 'monthly')
  ) {
    return null;
  }
  return {
    id: obj.id.trim(),
    type: obj.type,
    cat: obj.cat.trim(),
    amount: Math.round(obj.amount),
    note: typeof obj.note === 'string' ? obj.note : '',
    frequency: obj.frequency,
    weekdays: Array.isArray(obj.weekdays)
      ? obj.weekdays.filter(
          (w): w is number => typeof w === 'number' && w >= 0 && w <= 6,
        )
      : undefined,
    dayOfMonth:
      typeof obj.dayOfMonth === 'number' &&
      obj.dayOfMonth >= 1 &&
      obj.dayOfMonth <= 31
        ? Math.round(obj.dayOfMonth)
        : undefined,
    startDate: obj.startDate,
    enabled: obj.enabled !== false,
    lastGeneratedDate:
      typeof obj.lastGeneratedDate === 'string' &&
      DATE_RE.test(obj.lastGeneratedDate)
        ? obj.lastGeneratedDate
        : undefined,
    ts: typeof obj.ts === 'number' && Number.isFinite(obj.ts) ? obj.ts : Date.now(),
  };
}

const QUOTE_RE = /"/g;

async function writeAndShareCacheFile(params: {
  content: string;
  filename: string;
  title: string;
  mimeType: string;
}): Promise<void> {
  const path = `${CachesDirectoryPath}/${params.filename}`;
  await writeFile(path, params.content, 'utf8');
  await Share.open({
    title: params.title,
    url: `file://${path}`,
    type: params.mimeType,
    filename: params.filename,
    failOnCancel: false,
  });
}

/**
 * 构建 CSV 文本（含 UTF-8 BOM，兼容 Excel / WPS）。
 */
export function buildCsvContent(
  records: readonly LedgerRecord[],
  customCategories?: CustomCategories,
): string {
  const rows: string[][] = [['日期', '类型', '分类', '金额(元)', '备注']];
  [...records].sort(compareRecordsByDateAsc).forEach(r => {
    rows.push([
      r.date,
      r.type === 'expense' ? '支出' : '收入',
      catOf(r.type, r.cat, customCategories).name,
      (r.amount / 100).toFixed(2),
      r.note || '',
    ]);
  });

  return (
    '\uFEFF' +
    rows
      .map(row =>
        row.map(cell => `"${String(cell).replace(QUOTE_RE, '""')}"`).join(','),
      )
      .join('\r\n')
  );
}

export async function exportRecordsCsv(
  records: readonly LedgerRecord[],
  customCategories?: CustomCategories,
  today: string = todayStr(),
): Promise<void> {
  await writeAndShareCacheFile({
    content: buildCsvContent(records, customCategories),
    filename: `简账账单_${today}.csv`,
    title: '导出简账账单',
    mimeType: 'text/csv',
  });
}

/**
 * 生成可持久化、可校验的 JSON 全量备份文本。
 */
export function buildBackupJson(state: LedgerPersistedState): string {
  const envelope: BackupEnvelope = {
    format: BACKUP_FORMAT,
    version: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      records: state.records,
      budgets: state.budgets,
      privacy: state.privacy,
      customCategories: state.customCategories,
      ...(state.dayOverrides && Object.keys(state.dayOverrides).length > 0
        ? { dayOverrides: state.dayOverrides }
        : {}),
      ...(state.recurringRules && state.recurringRules.length > 0
        ? { recurringRules: state.recurringRules }
        : {}),
    },
  };
  return JSON.stringify(envelope, null, 2);
}

/**
 * 解析并严格校验 JSON 备份文本（兼容带外层 envelope 或直接包含 records 的状态对象）。
 */
export function parseBackupJson(rawText: string): ParseBackupResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: '请先粘贴备份 JSON 内容' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'JSON 格式有误，请检查是否完整复制' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: '备份内容不是有效的对象结构' };
  }

  const root = parsed as Record<string, unknown>;
  let payload: Record<string, unknown>;
  let exportedAt: string | undefined;

  if (root.format === BACKUP_FORMAT && root.data && typeof root.data === 'object') {
    payload = root.data as Record<string, unknown>;
    if (typeof root.exportedAt === 'string') {
      exportedAt = root.exportedAt;
    }
  } else if (Array.isArray(root.records)) {
    payload = root;
  } else {
    return { ok: false, error: '未识别到简账备份数据，请确认文件内容' };
  }

  if (!Array.isArray(payload.records)) {
    return { ok: false, error: '备份中缺少账单列表（records）' };
  }

  const records: LedgerRecord[] = [];
  for (let i = 0; i < payload.records.length; i++) {
    const rec = sanitizeRecord(payload.records[i]);
    if (!rec) {
      return { ok: false, error: `第 ${i + 1} 笔账单数据格式不合法` };
    }
    records.push(rec);
  }

  const rawBudgets =
    payload.budgets && typeof payload.budgets === 'object'
      ? (payload.budgets as Record<string, unknown>)
      : {};
  const totalBudget =
    typeof rawBudgets.total === 'number' && Number.isFinite(rawBudgets.total)
      ? Math.max(0, Math.round(rawBudgets.total))
      : 0;
  const catsBudget: Record<string, number> = {};
  if (rawBudgets.cats && typeof rawBudgets.cats === 'object') {
    for (const [k, v] of Object.entries(
      rawBudgets.cats as Record<string, unknown>,
    )) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        catsBudget[k] = Math.round(v);
      }
    }
  }

  const rawCustom =
    payload.customCategories && typeof payload.customCategories === 'object'
      ? (payload.customCategories as Record<string, unknown>)
      : {};
  const expenseCustom = Array.isArray(rawCustom.expense)
    ? rawCustom.expense
        .map(sanitizeCategoryMeta)
        .filter((item): item is CategoryMeta => item !== null)
    : [];
  const incomeCustom = Array.isArray(rawCustom.income)
    ? rawCustom.income
        .map(sanitizeCategoryMeta)
        .filter((item): item is CategoryMeta => item !== null)
    : [];

  const dayOverrides: DayOverrides = {};
  if (payload.dayOverrides && typeof payload.dayOverrides === 'object') {
    for (const [k, v] of Object.entries(
      payload.dayOverrides as Record<string, unknown>,
    )) {
      if (DATE_RE.test(k) && (v === 'workday' || v === 'rest')) {
        dayOverrides[k] = v;
      }
    }
  }

  const recurringRules = Array.isArray(payload.recurringRules)
    ? payload.recurringRules
        .map(sanitizeBackupRecurringRule)
        .filter((item): item is RecurringRule => item !== null)
    : [];

  return {
    ok: true,
    exportedAt,
    data: {
      records,
      budgets: {
        total: totalBudget,
        cats: catsBudget,
      },
      privacy: Boolean(payload.privacy),
      customCategories: {
        expense: expenseCustom,
        income: incomeCustom,
      },
      ...(Object.keys(dayOverrides).length > 0 ? { dayOverrides } : {}),
      ...(recurringRules.length > 0 ? { recurringRules } : {}),
    },
  };
}

export async function exportBackupJson(
  state: LedgerPersistedState,
  today: string = todayStr(),
): Promise<void> {
  await writeAndShareCacheFile({
    content: buildBackupJson(state),
    filename: `简账备份_${today}.json`,
    title: '导出简账完整备份',
    mimeType: 'application/json',
  });
}
