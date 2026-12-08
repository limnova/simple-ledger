import React from 'react';
import { Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors } from '../../../theme/tokens';
import { cn } from '../../../utils/cn';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';
import { NumText } from '../../ui/NumText';

const KEY_ROWS = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
] as const;

const KEY_PRESSED = { transform: [{ scale: 0.96 }] } as const;
const DONE_PRESSED = { transform: [{ scale: 0.97 }] } as const;

const DONE_READY_SHADOW = {
  shadowColor: '#e2653a',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.32,
  shadowRadius: 16,
  elevation: 5,
} as const;

const DONE_GRADIENT = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
} as const;

interface NumKeyProps {
  label: string;
  flex?: number;
  onPress: () => void;
}

function NumKey({ label, flex = 1, onPress }: NumKeyProps) {
  return (
    <AppPressable
      onPress={onPress}
      className="h-keypad rounded-ctrl bg-fill-soft items-center justify-center"
      style={{ flex }}
      pressedClassName="bg-peach-bg"
      pressedStyle={KEY_PRESSED}>
      <NumText className="text-[24px] text-ink">{label}</NumText>
    </AppPressable>
  );
}

interface RecordKeypadProps {
  isReady: boolean;
  isEditMode: boolean;
  hasOperator: boolean;
  onKeyPress: (key: string) => void;
}

export function RecordKeypad({
  isReady,
  isEditMode,
  hasOperator,
  onKeyPress,
}: RecordKeypadProps) {
  const doneLabel = hasOperator ? '=' : isEditMode ? '保存' : '完成';

  return (
    <View className="flex-row gap-s2 pt-s3 px-s4 border-t border-line">
      <View className="flex-[3] gap-s2">
        {KEY_ROWS.map((row, idx) => (
          <View key={idx} className="flex-row gap-s2">
            {row.map(k => (
              <NumKey key={k} label={k} onPress={() => onKeyPress(k)} />
            ))}
          </View>
        ))}
        <View className="flex-row gap-s2">
          {isEditMode ? (
            <AppPressable
              accessibilityRole="button"
              accessibilityLabel="清零"
              onPress={() => onKeyPress('clear')}
              className="flex-1 h-keypad rounded-ctrl bg-fill items-center justify-center"
              pressedClassName="bg-peach-bg"
              pressedStyle={KEY_PRESSED}>
              <Text className="text-[14px] font-medium text-ink-2">清零</Text>
            </AppPressable>
          ) : (
            <AppPressable
              accessibilityRole="button"
              accessibilityLabel="再记一笔"
              onPress={() => onKeyPress('again')}
              className="flex-1 h-keypad rounded-ctrl bg-fill items-center justify-center"
              pressedClassName="bg-peach-bg"
              pressedStyle={KEY_PRESSED}>
              <Text className="text-[14px] font-medium text-ink-2">再记</Text>
            </AppPressable>
          )}
          <NumKey label="0" flex={1} onPress={() => onKeyPress('0')} />
          <NumKey label="." flex={1} onPress={() => onKeyPress('.')} />
        </View>
      </View>

      <View className="flex-1 gap-s2">
        <AppPressable
          accessibilityRole="button"
          accessibilityLabel="删除一位"
          onPress={() => onKeyPress('del')}
          className="h-keypad rounded-ctrl bg-fill items-center justify-center"
          pressedClassName="bg-peach-bg"
          pressedStyle={KEY_PRESSED}>
          <UiIcon name="backspace" size={20} color={colors.ink} />
        </AppPressable>

        {/* 加减运算快捷键 */}
        <View className="flex-row gap-[6px]">
          <AppPressable
            accessibilityRole="button"
            accessibilityLabel="加"
            onPress={() => onKeyPress('+')}
            className="flex-1 h-keypad rounded-ctrl bg-fill items-center justify-center"
            pressedClassName="bg-peach-bg"
            pressedStyle={KEY_PRESSED}>
            <NumText className="text-[22px] text-ink">+</NumText>
          </AppPressable>
          <AppPressable
            accessibilityRole="button"
            accessibilityLabel="减"
            onPress={() => onKeyPress('-')}
            className="flex-1 h-keypad rounded-ctrl bg-fill items-center justify-center"
            pressedClassName="bg-peach-bg"
            pressedStyle={KEY_PRESSED}>
            <NumText className="text-[22px] text-ink">−</NumText>
          </AppPressable>
        </View>

        <AppPressable
          accessibilityRole="button"
          accessibilityLabel={doneLabel}
          onPress={() => onKeyPress('done')}
          className="h-[112px] rounded-ctrl overflow-hidden"
          style={isReady || hasOperator ? DONE_READY_SHADOW : undefined}
          pressedStyle={DONE_PRESSED}>
          {isReady || hasOperator ? (
            <LinearGradient
              colors={[colors.peach2, colors.coral]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={DONE_GRADIENT}>
              <Text
                className={cn(
                  'text-[16px] font-semibold text-white',
                  hasOperator && 'text-[24px]',
                )}>
                {doneLabel}
              </Text>
            </LinearGradient>
          ) : (
            <View className="flex-1 items-center justify-center bg-fill">
              <Text className="text-[16px] font-semibold text-ink-3">{doneLabel}</Text>
            </View>
          )}
        </AppPressable>
      </View>
    </View>
  );
}
