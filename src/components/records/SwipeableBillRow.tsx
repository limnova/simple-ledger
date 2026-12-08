import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { catOf } from '../../domain/categories';
import { useLedgerStore } from '../../store/useLedgerStore';
import { colors, gestures, motion } from '../../theme/tokens';
import type { LedgerRecord } from '../../types/ledger';
import { cn } from '../../utils/cn';
import { CatIcon } from '../icons/CatIcon';
import { AppPressable } from '../ui/AppPressable';
import { MoneyText } from '../ui/MoneyText';

export interface SwipeableBillRowProps {
  record: LedgerRecord;
  isFirst: boolean;
  isLast: boolean;
  isOpen: boolean;
  isFlashing: boolean;
  onOpenChange: (id: string | null) => void;
  onPress: (record: LedgerRecord) => void;
  onEdit: (record: LedgerRecord) => void;
  onDelete: (record: LedgerRecord) => void;
}

const OPEN_X = -gestures.swipeOpenOffset;
const THRESHOLD = -gestures.swipeOpenThreshold;

/**
 * 账单行（支持单行互斥左滑露出 编辑/删除，参数 1:1 对齐 design/theme.js gestures）
 */
export const SwipeableBillRow = React.memo(function SwipeableBillRowImpl({
  record,
  isFirst,
  isLast,
  isOpen,
  isFlashing,
  onOpenChange,
  onPress,
  onEdit,
  onDelete,
}: SwipeableBillRowProps) {
  const reducedMotion = useReducedMotion();
  const translateX = useSharedValue(isOpen ? OPEN_X : 0);
  const startX = useSharedValue(0);
  const flashProgress = useSharedValue(0);

  const customCategories = useLedgerStore(s => s.customCategories);
  const cat = catOf(record.type, record.cat, customCategories);
  const isExpense = record.type === 'expense';
  const sign = isExpense ? '-' : '+';
  const amountColor = isExpense ? colors.expense : colors.income;

  useEffect(() => {
    const target = isOpen ? OPEN_X : 0;
    translateX.value = reducedMotion
      ? target
      : withTiming(target, {
          duration: motion.dur2,
          easing: Easing.bezier(0.32, 0.72, 0.28, 1),
        });
  }, [isOpen, reducedMotion, translateX]);

  useEffect(() => {
    if (isFlashing && !reducedMotion) {
      flashProgress.value = withSequence(
        withTiming(1, { duration: 180 }),
        withTiming(1, { duration: 550 }),
        withTiming(0, { duration: 450 }),
      );
    }
  }, [flashProgress, isFlashing, reducedMotion]);

  const pan = Gesture.Pan()
    .activeOffsetX([-gestures.swipeIntentPx, gestures.swipeIntentPx])
    .failOffsetY([-10, 10])
    .onBegin(() => {
      startX.value = translateX.value;
    })
    .onUpdate(e => {
      const next = Math.max(OPEN_X, Math.min(0, startX.value + e.translationX));
      translateX.value = next;
    })
    .onEnd(() => {
      const shouldOpen = translateX.value < THRESHOLD;
      const target = shouldOpen ? OPEN_X : 0;
      translateX.value = withTiming(target, {
        duration: motion.dur2,
        easing: Easing.bezier(0.32, 0.72, 0.28, 1),
      });
      if (shouldOpen) {
        runOnJS(onOpenChange)(record.id);
      } else if (isOpen) {
        runOnJS(onOpenChange)(null);
      }
    });

  const rowAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const flashAnimStyle = useAnimatedStyle(() => ({
    opacity: flashProgress.value,
  }));

  return (
    <View
      className={cn(
        'mx-s4 bg-card overflow-hidden relative',
        isFirst && 'rounded-t-card',
        isLast && 'rounded-b-card mb-s3',
      )}>
      {/* 右侧左滑露出的编辑 / 删除操作 */}
      <View className="absolute right-0 top-0 bottom-0 flex-row">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`编辑${cat.name}账单`}
          className="w-[66px] items-center justify-center bg-ink"
          onPress={() => {
            onOpenChange(null);
            onEdit(record);
          }}>
          <Text className="text-white text-[14px] font-medium">编辑</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`删除${cat.name}账单`}
          className="w-[66px] items-center justify-center bg-danger"
          onPress={() => {
            onOpenChange(null);
            onDelete(record);
          }}>
          <Text className="text-white text-[14px] font-medium">删除</Text>
        </Pressable>
      </View>

      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.foreground, rowAnimStyle]}>
          <Animated.View
            pointerEvents="none"
            style={[styles.flashOverlay, flashAnimStyle]}
          />
          <AppPressable
            onPress={() => {
              if (isOpen) {
                onOpenChange(null);
                return;
              }
              onPress(record);
            }}
            className={cn(
              'flex-row items-center gap-s3 py-s3 px-s4',
              !isFirst && 'border-t border-line',
            )}
            pressedClassName="bg-fill-soft">
            <View className="w-8 h-8 items-center justify-center">
              <CatIcon name={cat.icon} color={cat.color} fill={cat.fill} size={32} />
            </View>
            <View className="flex-1 min-w-0 gap-[2px]">
              <Text className="text-[14px] font-medium text-ink leading-5" numberOfLines={1}>
                {cat.name}
              </Text>
              {record.note ? (
                <Text className="text-[12px] text-ink-3 leading-4" numberOfLines={1}>
                  {record.note}
                </Text>
              ) : null}
            </View>
            <MoneyText
              cents={record.amount}
              prefix={sign}
              className={cn(
                'text-[18px] leading-[22px]',
                isExpense ? 'text-expense' : 'text-income',
              )}
              maskVariant="pill"
              maskColor={amountColor}
            />
          </AppPressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
});

const styles = StyleSheet.create({
  // Animated.View 不是 NativeWind 包装组件，滑动壳层与闪烁遮罩保留在 style
  foreground: {
    backgroundColor: colors.card,
    position: 'relative',
  },
  flashOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#fff4ea',
  },
});
