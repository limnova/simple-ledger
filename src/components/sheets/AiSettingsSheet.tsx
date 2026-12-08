import React, { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAiConfigStore } from '../../store/useAiConfigStore';
import { useUiStore } from '../../store/useUiStore';
import { colors } from '../../theme/tokens';
import { AppPressable } from '../ui/AppPressable';
import { CircleButton } from '../ui/CircleButton';
import { BaseSheet } from './BaseSheet';

const SAVE_GRADIENT = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
} as const;

interface AiSettingsSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function AiSettingsSheet({ visible, onClose }: AiSettingsSheetProps) {
  const baseUrl = useAiConfigStore(s => s.baseUrl);
  const apiKey = useAiConfigStore(s => s.apiKey);
  const model = useAiConfigStore(s => s.model);
  const setConfig = useAiConfigStore(s => s.setConfig);
  const showToast = useUiStore(s => s.showToast);

  const [draftBaseUrl, setDraftBaseUrl] = useState(baseUrl);
  const [draftApiKey, setDraftApiKey] = useState(apiKey);
  const [draftModel, setDraftModel] = useState(model);

  useEffect(() => {
    if (!visible) {
      return;
    }
    setDraftBaseUrl(baseUrl);
    setDraftApiKey(apiKey);
    setDraftModel(model);
  }, [apiKey, baseUrl, model, visible]);

  const handleSave = () => {
    const nextBaseUrl = draftBaseUrl.trim().replace(/\/+$/, '');
    const nextApiKey = draftApiKey.trim();
    const nextModel = draftModel.trim();

    if (!/^https?:\/\/\S+$/i.test(nextBaseUrl)) {
      showToast('请填写有效的 API 地址');
      return;
    }
    if (!nextApiKey) {
      showToast('请填写 API Key');
      return;
    }
    if (!nextModel) {
      showToast('请填写模型名称');
      return;
    }

    setConfig({ baseUrl: nextBaseUrl, apiKey: nextApiKey, model: nextModel });
    onClose();
    showToast('AI 设置已保存');
  };

  return (
    <BaseSheet visible={visible} onClose={onClose} avoidKeyboard zIndex={70}>
      <View className="flex-row items-center justify-between px-s4 pt-s1 pb-s3">
        <Text className="text-[16px] font-semibold text-ink">AI 设置</Text>
        <CircleButton
          icon="x"
          variant="fill"
          accessibilityLabel="关闭"
          onPress={onClose}
        />
      </View>

      <View className="px-s4 gap-s3">
        <View>
          <Text className="text-[12px] font-medium text-ink-3 mb-[6px]">API 地址</Text>
          <TextInput
            value={draftBaseUrl}
            onChangeText={setDraftBaseUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="https://api.deepseek.com"
            placeholderTextColor={colors.ink3}
            className="h-btn bg-bg rounded-ctrl px-s4 text-[14px] text-ink"
          />
        </View>

        <View>
          <Text className="text-[12px] font-medium text-ink-3 mb-[6px]">模型</Text>
          <TextInput
            value={draftModel}
            onChangeText={setDraftModel}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="deepseek-chat"
            placeholderTextColor={colors.ink3}
            className="h-btn bg-bg rounded-ctrl px-s4 text-[14px] text-ink"
          />
        </View>

        <View>
          <Text className="text-[12px] font-medium text-ink-3 mb-[6px]">API Key</Text>
          <TextInput
            value={draftApiKey}
            onChangeText={setDraftApiKey}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="sk-..."
            placeholderTextColor={colors.ink3}
            className="h-btn bg-bg rounded-ctrl px-s4 text-[14px] text-ink"
          />
        </View>
      </View>

      <Text className="text-[12px] text-ink-3 mx-s4 mt-s3 leading-5">
        兼容 OpenAI 接口格式，可填写 DeepSeek、Kimi 等服务。密钥只保存在本机，不会上传或写入账单备份。
      </Text>

      <AppPressable
        accessibilityRole="button"
        accessibilityLabel="保存 AI 设置"
        onPress={handleSave}
        className="mx-s4 mt-s4 mb-s1 h-btn rounded-ctrl overflow-hidden"
        pressedClassName="opacity-90">
        <LinearGradient
          colors={[colors.peach1, colors.peach2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={SAVE_GRADIENT}>
          <Text className="text-[14px] font-semibold text-white">保存</Text>
        </LinearGradient>
      </AppPressable>
    </BaseSheet>
  );
}
