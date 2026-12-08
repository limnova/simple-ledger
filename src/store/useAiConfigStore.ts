import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const AI_CONFIG_STORAGE_KEY = 'jz-ai-config-v1';

export interface AiConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export const DEFAULT_AI_CONFIG: AiConfig = {
  baseUrl: 'https://api.deepseek.com',
  apiKey: '',
  model: 'deepseek-chat',
};

interface AiConfigStore extends AiConfig {
  setConfig: (config: AiConfig) => void;
}

/**
 * AI 解析服务配置（OpenAI 兼容接口）。
 * 密钥只保存在本机 AsyncStorage，不写入账单备份。
 */
export const useAiConfigStore = create<AiConfigStore>()(
  persist(
    set => ({
      ...DEFAULT_AI_CONFIG,
      setConfig: config => set({ ...config }),
    }),
    {
      name: AI_CONFIG_STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        baseUrl: state.baseUrl,
        apiKey: state.apiKey,
        model: state.model,
      }),
    },
  ),
);
