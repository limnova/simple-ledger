import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
import { triggerHaptic } from '../../utils/haptics';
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

  const handleEdit = () => {
    triggerHaptic('selection');
    onOpenChange(null);
    onEdit(record);
  };

  const handleDelete = () => {
    onOpenChange(null);
    onDelete(record);
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-gestures.swipeIntentPx, gestures.swipeIntentPx])
    .failOffsetY([-10, 10])
    .onBegin(() => {
      startX.value = translateX.value;
      // 开始滑动另一行时立即收起已展开的行
      if (!isOpen) {
        runOnJS(onOpenChange)(null);
      }
    })
    .onUpdate(e => {
      const next = Math.max(OPEN_X, Math.min(0, startX.value + e.translationX));
      translateX.value = next;
    })
    .onEnd(e => {
      // 快速甩动优先于位移阈值，让左滑/右滑更跟手
      const shouldOpen =
        e.velocityX < -500 ||
        (e.velocityX <= 500 && translateX.value < THRESHOLD);
      const target = shouldOpen ? OPEN_X : 0;
      translateX.value = withTiming(target, {
        duration: motion.dur2,
        easing: Easing.bezier(0.32, 0.72, 0.28, 1),
      });
      if (shouldOpen !== isOpen) {
        runOnJS(triggerHaptic)('selection');
      }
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
      <View
        className="absolute right-0 top-0 bottom-0 flex-row"
        accessibilityElementsHidden={!isOpen}
        importantForAccessibility={isOpen ? 'yes' : 'no-hide-descendants'}>
        <AppPressable
          accessibilityLabel={`编辑${cat.name}账单`}
          className="w-[66px] items-center justify-center bg-ink"
          pressedClassName="opacity-85"
          onPress={handleEdit}>
          <Text className="text-white text-[14px] font-medium">编辑</Text>
        </AppPressable>
        <AppPressable
          accessibilityLabel={`删除${cat.name}账单`}
          className="w-[66px] items-center justify-center bg-danger"
          pressedClassName="opacity-85"
          onPress={handleDelete}>
          <Text className="text-white text-[14px] font-medium">删除</Text>
        </AppPressable>
      </View>

      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.foreground, rowAnimStyle]}>
          <Animated.View
            pointerEvents="none"
            style={[styles.flashOverlay, flashAnimStyle]}
          />
          <AppPressable
            accessibilityHint="左滑可编辑或删除"
            accessibilityState={{ expanded: isOpen }}
            accessibilityActions={[
              { name: 'edit', label: `编辑${cat.name}账单` },
              { name: 'delete', label: `删除${cat.name}账单` },
            ]}
            onAccessibilityAction={event => {
              if (event.nativeEvent.actionName === 'edit') {
                handleEdit();
              } else if (event.nativeEvent.actionName === 'delete') {
                handleDelete();
              }
            }}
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
