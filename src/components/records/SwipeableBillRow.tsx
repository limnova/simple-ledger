import React, { useCallback, useEffect, useMemo, useRef } from 'react';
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
import { useUiStore } from '../../store/useUiStore';
import {
  colors,
  gestures,
  motion,
  radius,
  type CategoryMeta,
} from '../../theme/tokens';
import type { LedgerRecord } from '../../types/ledger';
import { CategoryBadge } from '../icons/CategoryBadge';
import { AppPressable } from '../ui/AppPressable';
import { MoneyText } from '../ui/MoneyText';

export interface SwipeableBillRowProps {
  record: LedgerRecord;
  category: CategoryMeta;
  isFirst: boolean;
  isLast: boolean;
  onPress: (record: LedgerRecord) => void;
  onEdit: (record: LedgerRecord) => void;
  onDelete: (record: LedgerRecord) => void;
}

const OPEN_X = -gestures.swipeOpenOffset;
const THRESHOLD = -gestures.swipeOpenThreshold;
const SWIPE_EASING = Easing.bezier(
  motion.ease[0],
  motion.ease[1],
  motion.ease[2],
  motion.ease[3],
);

/**
 * 账单行（支持单行互斥左滑露出 编辑/删除，原子订阅 isOpen/isFlashing，兼容 FlashList 单元复用）
 */
function SwipeableBillRowInner({
  record,
  category,
  isFirst,
  isLast,
  onPress,
  onEdit,
  onDelete,
}: SwipeableBillRowProps) {
  const reducedMotion = useReducedMotion();
  const isOpen = useUiStore(s => s.openSwipeId === record.id);
  const isFlashing = useUiStore(s => s.flashRecordId === record.id);
  const setOpenSwipeId = useUiStore(s => s.setOpenSwipeId);

  const translateX = useSharedValue(isOpen ? OPEN_X : 0);
  const startX = useSharedValue(0);
  const isOpenSV = useSharedValue(isOpen);
  const flashProgress = useSharedValue(0);

  const prevRecordIdRef = useRef(record.id);
  const recordIdRef = useRef(record.id);
  recordIdRef.current = record.id;

  const isExpense = record.type === 'expense';
  const sign = isExpense ? '-' : '+';
  const amountColor = isExpense ? colors.expense : colors.income;

  useEffect(() => {
    isOpenSV.value = isOpen;
    const target = isOpen ? OPEN_X : 0;
    const recycled = prevRecordIdRef.current !== record.id;
    prevRecordIdRef.current = record.id;

    if (recycled || reducedMotion) {
      translateX.value = target;
      if (recycled) {
        flashProgress.value = 0;
      }
      return;
    }
    translateX.value = withTiming(target, {
      duration: motion.dur2,
      easing: SWIPE_EASING,
    });
  }, [flashProgress, isOpen, isOpenSV, record.id, reducedMotion, translateX]);

  useEffect(() => {
    if (isFlashing && !reducedMotion) {
      flashProgress.value = withSequence(
        withTiming(1, { duration: 180 }),
        withTiming(1, { duration: 550 }),
        withTiming(0, { duration: 450 }),
      );
    }
  }, [flashProgress, isFlashing, reducedMotion]);

  const notifySwipeChange = useCallback(
    (opened: boolean) => {
      setOpenSwipeId(opened ? recordIdRef.current : null);
    },
    [setOpenSwipeId],
  );

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-gestures.swipeIntentPx, gestures.swipeIntentPx])
        .failOffsetY([-10, 10])
        .onBegin(() => {
          startX.value = translateX.value;
        })
        .onUpdate(e => {
          translateX.value = Math.max(
            OPEN_X,
            Math.min(0, startX.value + e.translationX),
          );
        })
        .onEnd(() => {
          const shouldOpen = translateX.value < THRESHOLD;
          const target = shouldOpen ? OPEN_X : 0;
          if (reducedMotion) {
            translateX.value = target;
          } else {
            translateX.value = withTiming(target, {
              duration: motion.dur2,
              easing: SWIPE_EASING,
            });
          }
          if (shouldOpen) {
            runOnJS(notifySwipeChange)(true);
          } else if (isOpenSV.value) {
            runOnJS(notifySwipeChange)(false);
          }
        }),
    [isOpenSV, notifySwipeChange, reducedMotion, startX, translateX],
  );

  const rowAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const flashAnimStyle = useAnimatedStyle(() => ({
    opacity: flashProgress.value,
  }));

  const handleEditPress = useCallback(() => {
    setOpenSwipeId(null);
    onEdit(record);
  }, [onEdit, record, setOpenSwipeId]);

  const handleDeletePress = useCallback(() => {
    setOpenSwipeId(null);
    onDelete(record);
  }, [onDelete, record, setOpenSwipeId]);

  const handleRowPress = useCallback(() => {
    if (useUiStore.getState().openSwipeId === record.id) {
      setOpenSwipeId(null);
      return;
    }
    onPress(record);
  }, [onPress, record, setOpenSwipeId]);

  return (
    <View
      style={[
        styles.outer,
        isFirst ? styles.firstCorners : null,
        isLast ? styles.lastCorners : null,
      ]}>
      {/* 右侧左滑露出的编辑 / 删除操作 */}
      <View style={styles.actions}>
        <AppPressable
          accessibilityRole="button"
          accessibilityLabel={`编辑${category.name}账单`}
          style={[styles.actionBtn, styles.editBtn]}
          pressedStyle={styles.actionPressed}
          onPress={handleEditPress}>
          <Text style={styles.actionText}>编辑</Text>
        </AppPressable>
        <AppPressable
          accessibilityRole="button"
          accessibilityLabel={`删除${category.name}账单`}
          style={[styles.actionBtn, styles.delBtn]}
          pressedStyle={styles.actionPressed}
          onPress={handleDeletePress}>
          <Text style={styles.actionText}>删除</Text>
        </AppPressable>
      </View>

      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.foreground, rowAnimStyle]}>
          <Animated.View
            pointerEvents="none"
            style={[styles.flashOverlay, flashAnimStyle]}
          />
          <AppPressable
            onPress={handleRowPress}
            style={[styles.row, !isFirst ? styles.rowBorder : null]}
            pressedStyle={styles.rowPressed}>
            <CategoryBadge
              name={category.icon}
              color={category.color}
              fill={category.fill}
            />
            <View style={styles.main}>
              <View style={styles.catRow}>
                <Text style={styles.catName} numberOfLines={1}>
                  {category.name}
                </Text>
                {record.recurringRuleId ? (
                  <View style={styles.fixedTag}>
                    <Text style={styles.fixedTagText}>固定</Text>
                  </View>
                ) : null}
              </View>
              {record.note ? (
                <Text style={styles.note} numberOfLines={1}>
                  {record.note}
                </Text>
              ) : null}
            </View>
            <MoneyText
              cents={record.amount}
              prefix={sign}
              style={[
                styles.amount,
                isExpense ? styles.amountExpense : styles.amountIncome,
              ]}
              maskVariant="pill"
              maskColor={amountColor}
            />
          </AppPressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

export const SwipeableBillRow = React.memo(SwipeableBillRowInner);
SwipeableBillRow.displayName = 'SwipeableBillRow';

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
  actionPressed: {
    opacity: 0.85,
  },
  editBtn: {
    backgroundColor: colors.ink,
  },
  delBtn: {
    backgroundColor: colors.danger,
  },
  actionText: {
    color: colors.card,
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
    backgroundColor: colors.peachBg,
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
  main: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  catName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.ink,
    lineHeight: 24,
    flexShrink: 1,
  },
  fixedTag: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.pill,
    backgroundColor: colors.peachBg,
  },
  fixedTagText: {
    fontSize: 10,
    fontWeight: '500',
    color: colors.coralDeep,
    lineHeight: 14,
  },
  note: {
    fontSize: 12,
    color: colors.ink2,
    lineHeight: 18,
  },
  amount: {
    maxWidth: '46%',
    fontSize: 20,
    lineHeight: 24,
  },
  amountExpense: {
    color: colors.expense,
  },
  amountIncome: {
    color: colors.income,
  },
});
