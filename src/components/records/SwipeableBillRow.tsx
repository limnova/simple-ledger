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
import { useLedgerStore } from '../../store/useLedgerStore';
import { colors, gestures, motion, radius } from '../../theme/tokens';
import type { LedgerRecord } from '../../types/ledger';
import { catOf } from '../../utils/ledger';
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
export const SwipeableBillRow = React.memo(function SwipeableBillRow({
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

  const cornerStyle = [
    isFirst && styles.firstCorners,
    isLast && styles.lastCorners,
  ];

  return (
    <View style={[styles.outer, cornerStyle]}>
      {/* 右侧左滑露出的编辑 / 删除操作 */}
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`编辑${cat.name}账单`}
          style={[styles.actionBtn, styles.editBtn]}
          onPress={() => {
            onOpenChange(null);
            onEdit(record);
          }}>
          <Text style={styles.actionText}>编辑</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`删除${cat.name}账单`}
          style={[styles.actionBtn, styles.delBtn]}
          onPress={() => {
            onOpenChange(null);
            onDelete(record);
          }}>
          <Text style={styles.actionText}>删除</Text>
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
            style={[styles.row, !isFirst && styles.rowBorder]}
            pressedStyle={styles.rowPressed}>
            <View style={styles.iconWrap}>
              <CatIcon name={cat.icon} color={cat.color} fill={cat.fill} size={32} />
            </View>
            <View style={styles.main}>
              <Text style={styles.catName} numberOfLines={1}>
                {cat.name}
              </Text>
              {record.note ? (
                <Text style={styles.note} numberOfLines={1}>
                  {record.note}
                </Text>
              ) : null}
            </View>
            <MoneyText
              cents={record.amount}
              prefix={sign}
              style={[styles.amount, { color: amountColor }]}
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
  outer: {
    marginHorizontal: 16,
    backgroundColor: colors.card,
    overflow: 'hidden',
    position: 'relative',
  },
  firstCorners: {
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
  },
  lastCorners: {
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
    marginBottom: 12,
  },
  actions: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
  },
  actionBtn: {
    width: gestures.swipeActionWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtn: {
    backgroundColor: colors.ink,
  },
  delBtn: {
    backgroundColor: colors.danger,
  },
  actionText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  rowPressed: {
    backgroundColor: colors.fillSoft,
  },
  iconWrap: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  catName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
    lineHeight: 20,
  },
  note: {
    fontSize: 12,
    color: colors.ink3,
    lineHeight: 16,
  },
  amount: {
    fontSize: 18,
    lineHeight: 22,
  },
});
