import { getCategoriesForType } from '../domain/categories';
import type { AiConfig } from '../store/useAiConfigStore';
import type { CustomCategories, RecordType } from '../types/ledger';

export interface AiRecordDraft {
  type: RecordType;
  cat: string;
  amount: number; // 分（整数）
  note: string;
}

export type AiParseResult =
  | { ok: true; draft: AiRecordDraft }
  | { ok: false; message: string };

const REQUEST_TIMEOUT_MS = 20000;
const NOTE_MAX_LENGTH = 30;

function buildCategoryLines(customCategories?: CustomCategories): string {
  const format = (type: RecordType) =>
    getCategoriesForType(type, customCategories)
      .map(c => `${c.key}:${c.name}`)
      .join('、');
  return `支出分类：${format('expense')}\n收入分类：${format('income')}`;
}

function buildSystemPrompt(customCategories?: CustomCategories): string {
  return [
    '你是「简账」App 的记账助手。根据用户的一句话，提取一笔收支记录，只能输出一个 JSON 对象。',
    '',
    '输出格式：',
    '{"type":"expense","cat":"food","amount_cents":2800,"note":"午饭"}',
    '',
    '字段规则：',
    '- type：expense（支出）或 income（收入）；无法判断时用 expense。',
    '- cat：必须从下面的分类 key 中选择，不能自造。',
    '- amount_cents：金额，单位是「分」的整数；例如 28 元 = 2800，16.5 元 = 1650。',
    `- note：简短备注，最多 20 个汉字，保留原文关键信息。`,
    '',
    '可用分类：',
    buildCategoryLines(customCategories),
  ].join('\n');
}

function chatCompletionsUrl(baseUrl: string): string {
  const base = baseUrl.trim().replace(/\/+$/, '');
  return base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
}

function extractJson(content: string): unknown {
  const trimmed = content.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const matched = trimmed.match(/\{[\s\S]*\}/);
    if (!matched) {
      return null;
    }
    try {
      return JSON.parse(matched[0]);
    } catch {
      return null;
    }
  }
}

function readRecordType(value: unknown): RecordType | null {
  if (value === 'income' || value === '收入') {
    return 'income';
  }
  if (value === 'expense' || value === '支出') {
    return 'expense';
  }
  return null;
}

function readAmountCents(value: unknown): number | null {
  if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) {
    return value;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

function toDraft(
  raw: Record<string, unknown>,
  customCategories?: CustomCategories,
): AiParseResult {
  const type = readRecordType(raw.type);
  if (!type) {
    return { ok: false, message: 'AI 没有识别出收支类型，请换个说法再试一次' };
  }

  const amount = readAmountCents(raw.amount_cents);
  if (amount === null) {
    return { ok: false, message: 'AI 没有识别出有效金额，请换个说法再试一次' };
  }

  const catList = getCategoriesForType(type, customCategories);
  const catInput = typeof raw.cat === 'string' ? raw.cat.trim() : '';
  const matched = catList.find(c => c.key === catInput || c.name === catInput);
  const cat = matched?.key ?? (type === 'expense' ? 'other-out' : 'other-in');

  const note = typeof raw.note === 'string' ? raw.note.trim().slice(0, NOTE_MAX_LENGTH) : '';

  return { ok: true, draft: { type, cat, amount, note } };
}

function httpErrorMessage(status: number): string {
  if (status === 401 || status === 403) {
    return 'API Key 无效或没有权限，请检查 AI 设置';
  }
  if (status === 404) {
    return 'AI 接口地址不存在，请检查 AI 设置';
  }
  if (status === 429) {
    return '请求太频繁，请稍后再试';
  }
  if (status >= 500) {
    return 'AI 服务暂时不可用，请稍后再试';
  }
  return `AI 请求失败（HTTP ${status}）`;
}

export interface ParseRecordTextInput {
  text: string;
  config: AiConfig;
  customCategories?: CustomCategories;
}

/**
 * 调用 OpenAI 兼容的 chat/completions 接口，把一句话解析成账单草稿。
 * 金额始终以「分」的整数返回，避免浮点金额运算。
 */
export async function parseRecordText({
  text,
  config,
  customCategories,
}: ParseRecordTextInput): Promise<AiParseResult> {
  const baseUrl = config.baseUrl.trim();
  const apiKey = config.apiKey.trim();
  const model = config.model.trim();

  if (!/^https?:\/\/\S+$/i.test(baseUrl)) {
    return { ok: false, message: 'AI 接口地址无效，请检查 AI 设置' };
  }
  if (!apiKey) {
    return { ok: false, message: '请先在 AI 设置中填写 API Key' };
  }
  if (!model) {
    return { ok: false, message: '请先在 AI 设置中填写模型名称' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(chatCompletionsUrl(baseUrl), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: buildSystemPrompt(customCategories) },
          { role: 'user', content: text.trim() },
        ],
        response_format: { type: 'json_object' },
        temperature: 0,
        max_tokens: 200,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { ok: false, message: httpErrorMessage(response.status) };
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      return { ok: false, message: 'AI 返回内容为空，请再试一次' };
    }

    const parsed = extractJson(content);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, message: 'AI 返回格式异常，请再试一次' };
    }

    return toDraft(parsed as Record<string, unknown>, customCategories);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return { ok: false, message: 'AI 响应超时，请检查网络后重试' };
    }
    return { ok: false, message: '网络请求失败，请检查网络和接口地址' };
  } finally {
    clearTimeout(timer);
  }
}
