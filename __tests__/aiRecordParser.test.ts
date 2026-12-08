import { parseRecordText } from '../src/services/aiRecordParser';
import type { AiConfig } from '../src/store/useAiConfigStore';

const CONFIG: AiConfig = {
  baseUrl: 'https://api.deepseek.com',
  apiKey: 'sk-test',
  model: 'deepseek-chat',
};

function mockChatResponse(content: string) {
  return jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ choices: [{ message: { content } }] }),
  });
}

describe('parseRecordText', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('parses a valid draft with amount in cents', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(
      mockChatResponse(
        '{"type":"expense","cat":"food","amount_cents":2800,"note":"午饭"}',
      ),
    );

    await expect(parseRecordText({ text: '午饭 28 元', config: CONFIG })).resolves.toEqual({
      ok: true,
      draft: { type: 'expense', cat: 'food', amount: 2800, note: '午饭' },
    });
  });

  test('accepts fenced JSON and falls back to the default category', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(
      mockChatResponse(
        '```json\n{"type":"income","cat":"unknown","amount_cents":800000,"note":"工资"}\n```',
      ),
    );

    const result = await parseRecordText({ text: '工资到账 8000', config: CONFIG });
    expect(result).toEqual({
      ok: true,
      draft: { type: 'income', cat: 'other-in', amount: 800000, note: '工资' },
    });
  });

  test('rejects non-integer or non-positive amounts', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(
      mockChatResponse('{"type":"expense","cat":"food","amount_cents":28.5,"note":""}'),
    );

    const result = await parseRecordText({ text: '午饭', config: CONFIG });
    expect(result.ok).toBe(false);
  });

  test('maps HTTP 401 to a key configuration message', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 401,
    } as Response);

    const result = await parseRecordText({ text: '午饭', config: CONFIG });
    expect(result).toEqual({
      ok: false,
      message: 'API Key 无效或没有权限，请检查 AI 设置',
    });
  });

  test('does not call the network without an API key', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');

    const result = await parseRecordText({
      text: '午饭',
      config: { ...CONFIG, apiKey: '  ' },
    });
    expect(result.ok).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
