import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { categories, colors, layout, radius } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { CatIcon } from '../icons/CatIcon';
import { AppPressable } from '../ui/AppPressable';
import { CircleButton } from '../ui/CircleButton';
import { NumText } from '../ui/NumText';
import { BaseSheet } from './BaseSheet';
import { RecordKeypad } from './record/RecordKeypad';
import { RecordMetaInputs } from './record/RecordMetaInputs';
import { useRecordForm } from './record/useRecordForm';

const RECORD_TYPES: RecordType[] = ['expense', 'income'];

export function RecordSheet() {
  const reducedMotion = useReducedMotion();
  const shakeX = useSharedValue(0);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const triggerShake = () => {
    if (reducedMotion) {
      return;
    }
    shakeX.value = withSequence(
      withTiming(-6, { duration: 75 }),
      withTiming(5, { duration: 75 }),
      withTiming(-3, { duration: 75 }),
      withTiming(0, { duration: 75 }),
    );
  };

  const form = useRecordForm({ onEmptyAmount: triggerShake });
  const catList = categories[form.type];

  return (
    <BaseSheet
      visible={form.sheet.open}
      onClose={form.handleCloseSheet}
      avoidKeyboard={form.isNoteFocused}
      maxHeightPct={0.96}>
      {/* 顶栏：支出/收入分段 + 关闭 */}
      <View style={styles.head}>
        <View style={styles.seg}>
          {RECORD_TYPES.map(t => {
            const active = form.type === t;
            return (
              <Pressable
                key={t}
                onPress={() => form.handleSwitchType(t)}
                style={[styles.segBtn, active && styles.segBtnActive]}>
                <Text
                  style={[
                    styles.segText,
                    active &&
                      (t === 'expense'
                        ? styles.segTextExpense
                        : styles.segTextIncome),
                  ]}>
                  {t === 'expense' ? '支出' : '收入'}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <CircleButton
          icon="x"
          variant="fill"
          accessibilityLabel="关闭"
          onPress={form.closeRecordSheet}
        />
      </View>

      {/* 5 列分类网格 */}
      <ScrollView
        style={styles.catGridWrap}
        showsVerticalScrollIndicator={false}>
        <View style={styles.catGrid}>
          {catList.map(c => {
            const selected = c.key === form.cat;
            return (
              <AppPressable
                key={c.key}
                onPress={() => form.handleSelectCat(c.key)}
                style={styles.catBtn}
                pressedStyle={styles.catBtnPressed}>
                <View
                  style={[
                    styles.catCircle,
                    selected && styles.catCircleSelected,
                    selected && {
                      backgroundColor: c.fill,
                      borderColor: c.color,
                    },
                  ]}>
                  <CatIcon
                    name={c.icon}
                    color={c.color}
                    fill={c.fill}
                    size={32}
                  />
                </View>
                <Text
                  style={[styles.catLabel, selected && { color: c.color }]}>
                  {c.name}
                </Text>
              </AppPressable>
            );
          })}
        </View>
      </ScrollView>

      <RecordMetaInputs
        date={form.date}
        quickDates={form.quickDates}
        showDatePicker={form.showDatePicker}
        note={form.note}
        isNoteFocused={form.isNoteFocused}
        suggestions={form.suggestions}
        noteInputRef={form.noteInputRef}
        onSelectDate={form.handleSelectDate}
        onToggleDatePicker={form.handleToggleDatePicker}
        onDateChange={form.handleDateChange}
        onChangeNote={form.setNote}
        onFocusNote={() => form.setIsNoteFocused(true)}
        onBlurNote={() => form.setIsNoteFocused(false)}
        onDismissNote={form.handleDismissNote}
        onSelectSuggestion={form.handleSelectSuggestion}
      />

      {/* 金额显示 */}
      <Animated.View style={[styles.amountDisplay, shakeStyle]}>
        <NumText style={styles.amountCur}>¥</NumText>
        <NumText style={styles.amountVal} numberOfLines={1}>
          {form.amountStr}
        </NumText>
      </Animated.View>

      {/* 4 行自绘键盘（输入备注时自动折叠避让系统输入法） */}
      {!form.isNoteFocused ? (
        <RecordKeypad
          isReady={form.isReady}
          isEditMode={form.sheet.mode === 'edit'}
          onKeyPress={form.handleKeyPress}
        />
      ) : null}
    </BaseSheet>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  seg: {
    flexDirection: 'row',
    height: layout.segHeight,
    backgroundColor: colors.fill,
    borderRadius: radius.pill,
    padding: 4,
  },
  segBtn: {
    height: 28,
    paddingHorizontal: 20,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segBtnActive: {
    backgroundColor: colors.card,
    shadowColor: '#2b2a33',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  segText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  segTextExpense: {
    color: colors.expense,
  },
  segTextIncome: {
    color: colors.income,
  },
  catGridWrap: {
    maxHeight: 168,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 6,
  },
  catBtn: {
    width: '20%',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
  },
  catBtnPressed: {
    transform: [{ scale: 0.94 }],
  },
  catCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catCircleSelected: {
    borderWidth: 2,
  },
  catLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
  },
  amountDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'flex-end',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  amountCur: {
    fontSize: 20,
    color: colors.ink2,
  },
  amountVal: {
    fontSize: 40,
    lineHeight: 42,
    color: colors.ink,
    letterSpacing: 0.5,
  },
});
