import React from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import { colors } from '../../../theme/tokens';
import { cn } from '../../../utils/cn';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';

const EXAMPLES = ['午饭 28 元', '打车 16.5 元', '工资到账 8000'];

interface RecordAiInputProps {
  text: string;
  loading: boolean;
  configured: boolean;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onSubmit: () => void;
  onOpenSettings: () => void;
}

export function RecordAiInput({
  text,
  loading,
  configured,
  onChangeText,
  onFocus,
  onBlur,
  onSubmit,
  onOpenSettings,
}: RecordAiInputProps) {
  if (!configured) {
    return (
      <View className="px-s4 pt-s3 pb-s5">
        <View className="items-center rounded-card bg-fill-soft border border-line px-s5 py-s6">
          <View className="w-11 h-11 rounded-full bg-peach-bg items-center justify-center">
            <UiIcon name="sparkle" size={24} color={colors.coral} />
          </View>
          <Text className="text-title font-semibold text-ink mt-s3">开启 AI 记账</Text>
          <Text className="text-[12px] text-ink-3 mt-s1 text-center leading-5">
            填写 DeepSeek API Key 后，输入一句话就能自动识别收支、分类、金额和备注
          </Text>
          <AppPressable
            accessibilityRole="button"
            accessibilityLabel="去配置 AI"
            onPress={onOpenSettings}
            className="mt-s4 h-btn px-s6 rounded-ctrl bg-coral items-center justify-center"
            pressedClassName="opacity-85">
            <Text className="text-[14px] font-semibold text-white">去配置</Text>
          </AppPressable>
          <Text className="text-[11px] text-ink-3 mt-s2 text-center">
            密钥只保存在本机，不会上传或写入账单备份
          </Text>
        </View>
      </View>
    );
  }

  const canSubmit = text.trim().length > 0 && !loading;

  return (
    <View className="px-s4 pt-s2 pb-s4">
      <View className="rounded-card bg-fill-soft border border-line p-s4">
        <View className="flex-row items-center gap-s2">
          <View className="w-7 h-7 rounded-full bg-peach-bg items-center justify-center">
            <UiIcon name="sparkle" size={16} color={colors.coral} />
          </View>
          <Text className="text-[14px] font-semibold text-ink">一句话记账</Text>
          <AppPressable
            accessibilityRole="button"
            accessibilityLabel="AI 设置"
            onPress={onOpenSettings}
            className="ml-auto h-7 px-s3 rounded-pill bg-card items-center justify-center"
            pressedClassName="bg-peach-bg">
            <Text className="text-[12px] text-ink-3">AI 设置</Text>
          </AppPressable>
        </View>

        <TextInput
          value={text}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          multiline
          maxLength={120}
          editable={!loading}
          placeholder="例如：午饭花了 28 元"
          placeholderTextColor={colors.ink3}
          textAlignVertical="top"
          className="mt-s3 min-h-[88px] rounded-ctrl bg-card px-s4 py-s3 text-[15px] text-ink"
        />

        <View className="flex-row flex-wrap gap-s2 mt-s3">
          {EXAMPLES.map(example => (
            <AppPressable
              key={example}
              disabled={loading}
              onPress={() => onChangeText(example)}
              className="h-7 px-s3 rounded-pill bg-card items-center justify-center"
              pressedClassName="bg-peach-bg">
              <Text className="text-[12px] text-ink-3">{example}</Text>
            </AppPressable>
          ))}
        </View>

        <AppPressable
          accessibilityRole="button"
          accessibilityLabel="AI 记一笔"
          disabled={!canSubmit}
          onPress={onSubmit}
          className={cn(
            'mt-s4 h-btn rounded-ctrl items-center justify-center',
            canSubmit ? 'bg-coral' : 'bg-fill',
          )}
          pressedClassName={canSubmit ? 'opacity-85' : undefined}>
          <View className="flex-row items-center gap-s2">
            {loading ? (
              <ActivityIndicator size="small" color={colors.ink3} />
            ) : (
              <UiIcon
                name="sparkle"
                size={16}
                color={canSubmit ? '#ffffff' : colors.ink3}
              />
            )}
            <Text
              className={cn(
                'text-[14px] font-semibold',
                canSubmit ? 'text-white' : 'text-ink-3',
              )}>
              {loading ? 'AI 识别中…' : 'AI 记一笔'}
            </Text>
          </View>
        </AppPressable>
      </View>

      <Text className="text-[11px] text-ink-3 mt-s2 text-center leading-4">
        AI 会自动识别收支、分类、金额和备注（默认记为今天），保存后可在流水中修改
      </Text>
    </View>
  );
}
