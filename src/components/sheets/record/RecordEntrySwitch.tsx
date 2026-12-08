import React from 'react';
import { Text, View } from 'react-native';
import { colors } from '../../../theme/tokens';
import { cn } from '../../../utils/cn';
import type { RecordType } from '../../../types/ledger';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';
import { CircleButton } from '../../ui/CircleButton';

export type RecordEntryMode = 'manual' | 'ai';

const RECORD_TYPES: RecordType[] = ['expense', 'income'];

const SEG_ACTIVE_SHADOW = {
  shadowColor: '#2b2a33',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 8,
  elevation: 2,
} as const;

interface RecordEntrySwitchProps {
  mode: RecordEntryMode;
  allowAi?: boolean;
  type: RecordType;
  onChangeMode: (mode: RecordEntryMode) => void;
  onChangeType: (type: RecordType) => void;
  onClose: () => void;
}

export function RecordEntrySwitch({
  mode,
  allowAi = true,
  type,
  onChangeMode,
  onChangeType,
  onClose,
}: RecordEntrySwitchProps) {
  return (
    <View className="flex-row items-center justify-between px-s4 pb-s2">
      <View className="flex-row items-center gap-s2">
        {/* 手动 / AI 切换（编辑已有账单时不显示） */}
        {allowAi ? (
          <View className="flex-row h-seg bg-fill rounded-pill p-s1">
            <AppPressable
              onPress={() => onChangeMode('manual')}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === 'manual' }}
              className={cn(
                'h-[28px] px-s3 rounded-pill items-center justify-center',
                mode === 'manual' && 'bg-card',
              )}
              pressedClassName="opacity-80"
              style={mode === 'manual' ? SEG_ACTIVE_SHADOW : undefined}>
              <Text
                className={cn(
                  'text-[14px] font-medium text-ink-2',
                  mode === 'manual' && 'text-ink',
                )}>
                手动
              </Text>
            </AppPressable>
            <AppPressable
              onPress={() => onChangeMode('ai')}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === 'ai' }}
              className={cn(
                'h-[28px] px-s3 rounded-pill flex-row items-center justify-center gap-[3px]',
                mode === 'ai' && 'bg-card',
              )}
              pressedClassName="opacity-80"
              style={mode === 'ai' ? SEG_ACTIVE_SHADOW : undefined}>
              <UiIcon
                name="sparkle"
                size={12}
                color={mode === 'ai' ? colors.coral : colors.ink2}
              />
              <Text
                className={cn(
                  'text-[14px] font-medium text-ink-2',
                  mode === 'ai' && 'text-coral',
                )}>
                AI
              </Text>
            </AppPressable>
          </View>
        ) : null}

        {/* 支出 / 收入（AI 模式由模型判断，不需要手动切换） */}
        {mode === 'manual' ? (
          <View className="flex-row h-seg bg-fill rounded-pill p-s1">
            {RECORD_TYPES.map(t => {
              const active = type === t;
              return (
                <AppPressable
                  key={t}
                  onPress={() => onChangeType(t)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  className={cn(
                    'h-[28px] px-s4 rounded-pill items-center justify-center',
                    active && 'bg-card',
                  )}
                  pressedClassName="opacity-80"
                  style={active ? SEG_ACTIVE_SHADOW : undefined}>
                  <Text
                    className={cn(
                      'text-[14px] font-medium text-ink-2',
                      active && (t === 'expense' ? 'text-expense' : 'text-income'),
                    )}>
                    {t === 'expense' ? '支出' : '收入'}
                  </Text>
                </AppPressable>
              );
            })}
          </View>
        ) : null}
      </View>

      <CircleButton icon="x" variant="fill" accessibilityLabel="关闭" onPress={onClose} />
    </View>
  );
}
