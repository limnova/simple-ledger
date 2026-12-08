import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { AppPressable } from '../../components/ui/AppPressable';
import { CircleButton } from '../../components/ui/CircleButton';
import { NumText } from '../../components/ui/NumText';
import type { ReportMode } from '../../store/useUiStore';
import { colors, motion, shadows } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { cn } from '../../utils/cn';

const MODES: Array<{ key: ReportMode; label: string }> = [
  { key: 'week', label: '周报' },
  { key: 'month', label: '月报' },
  { key: 'year', label: '年报' },
];

const RECORD_TYPES: RecordType[] = ['expense', 'income'];

interface ReportFilterBarProps {
  mode: ReportMode;
  type: RecordType;
  periodLabel: string;
  onChangeMode: (mode: ReportMode) => void;
  onChangeType: (type: RecordType) => void;
  onShiftPeriod: (delta: number) => void;
}

export function ReportFilterBar({
  mode,
  type,
  periodLabel,
  onChangeMode,
  onChangeType,
  onShiftPeriod,
}: ReportFilterBarProps) {
  const reducedMotion = useReducedMotion();
  const [segWidth, setSegWidth] = useState(0);

  const modeIndex = MODES.findIndex(m => m.key === mode);
  const thumbX = useSharedValue(0);

  useEffect(() => {
    if (segWidth <= 0) {
      return;
    }
    const tabW = (segWidth - 8) / 3;
    const target = modeIndex * tabW;
    thumbX.value = reducedMotion
      ? target
      : withTiming(target, {
          duration: motion.dur2,
          easing: Easing.bezier(0.32, 0.72, 0.28, 1),
        });
  }, [modeIndex, reducedMotion, segWidth, thumbX]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
  }));

  const handleSegLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - segWidth) > 1) {
      setSegWidth(w);
    }
  };

  return (
    <>
      {/* 周报 / 月报 / 年报 胶囊分段器 */}
      <View
        className="mx-s4 mt-s1 h-12 p-s1 rounded-pill bg-card flex-row relative"
        style={shadows.card}
        onLayout={handleSegLayout}>
        {segWidth > 0 ? (
          <Animated.View
            style={[
              styles.segThumbWrap,
              { width: (segWidth - 8) / 3 },
              thumbStyle,
            ]}>
            <LinearGradient
              colors={[colors.peach2, colors.coral]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.segThumb}
            />
          </Animated.View>
        ) : null}

        {MODES.map(m => {
          const active = mode === m.key;
          return (
            <AppPressable
              key={m.key}
              onPress={() => onChangeMode(m.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              className="flex-1 h-10 items-center justify-center"
              pressedClassName="opacity-80">
              <Text
                className={cn(
                  'text-[14px] font-medium text-ink-2',
                  active && 'text-white',
                )}>
                {m.label}
              </Text>
            </AppPressable>
          );
        })}
      </View>

      {/* 期间切换 + 支出/收入胶囊 */}
      <View className="flex-row items-center justify-between gap-s2 mx-s4 mt-s3">
        <View className="flex-row items-center gap-s2 flex-1 min-w-0">
          <CircleButton
            icon="chevron-left"
            variant="card"
            accessibilityLabel="上一期"
            onPress={() => onShiftPeriod(-1)}
          />
          <NumText className="text-[14px] text-ink shrink" numberOfLines={1}>
            {periodLabel}
          </NumText>
          <CircleButton
            icon="chevron-right"
            variant="card"
            accessibilityLabel="下一期"
            onPress={() => onShiftPeriod(1)}
          />
        </View>

        <View className="flex-row h-seg bg-card rounded-pill p-s1" style={shadows.card}>
          {RECORD_TYPES.map(t => {
            const active = type === t;
            return (
              <AppPressable
                key={t}
                onPress={() => onChangeType(t)}
                accessibilityState={{ selected: active }}
                className={cn(
                  'h-[28px] px-s4 rounded-pill items-center justify-center',
                  active && 'bg-coral',
                )}
                pressedClassName="opacity-80">
                <Text
                  className={cn(
                    'text-[14px] font-medium text-ink-2',
                    active && 'text-white',
                  )}>
                  {t === 'expense' ? '支出' : '收入'}
                </Text>
              </AppPressable>
            );
          })}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  // Animated.View 与 LinearGradient 不是 NativeWind 包装组件，静态样式保留在 style
  segThumbWrap: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 999,
    overflow: 'hidden',
    shadowColor: '#e2653a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.34,
    shadowRadius: 12,
    elevation: 4,
  },
  segThumb: {
    flex: 1,
    borderRadius: 999,
  },
});
