import React, { useMemo, useState } from 'react';
import {
  Keyboard,
  Pressable,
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
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import {
  categories,
  colors,
  layout,
  radius,
  type CategoryMeta,
} from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { getCategoriesForType } from '../../utils/ledger';
import { CircleButton } from '../ui/CircleButton';
import { NumText } from '../ui/NumText';
import { BaseSheet } from './BaseSheet';
import { AddCategorySheet } from './record/AddCategorySheet';
import { RecordCategoryGrid } from './record/RecordCategoryGrid';
import { RecordKeypad } from './record/RecordKeypad';
import { RecordMetaInputs } from './record/RecordMetaInputs';
import { useRecordForm } from './record/useRecordForm';

const RECORD_TYPES: RecordType[] = ['expense', 'income'];

export function RecordSheet() {
  const reducedMotion = useReducedMotion();
  const shakeX = useSharedValue(0);
  const [addCatOpen, setAddCatOpen] = useState(false);

  const customCategories = useLedgerStore(s => s.customCategories);
  const deleteCategory = useLedgerStore(s => s.deleteCategory);
  const showConfirm = useUiStore(s => s.showConfirm);
  const showToast = useUiStore(s => s.showToast);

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
  const catList = useMemo(
    () => getCategoriesForType(form.type, customCategories),
    [customCategories, form.type],
  );

  const handleOpenAddCat = () => {
    Keyboard.dismiss();
    form.setIsNoteFocused(false);
    setAddCatOpen(true);
  };

  const handleCategoryCreated = (created: CategoryMeta) => {
    setAddCatOpen(false);
    form.handleSelectCat(created.key);
  };

  const handleLongPressCustomCat = (target: CategoryMeta) => {
    showConfirm({
      title: `删除分类「${target.name}」`,
      text: '删除后该分类不再可选，已有账单将保留并归入「其他」。确定删除吗？',
      confirmLabel: '确认删除',
      onConfirm: () => {
        deleteCategory(form.type, target.key);
        if (form.cat === target.key) {
          form.handleSelectCat(categories[form.type][0].key);
        }
        showToast(`已删除分类「${target.name}」`);
      },
    });
  };

  const handleCloseAll = () => {
    setAddCatOpen(false);
    form.handleCloseSheet();
  };

  return (
    <>
      <BaseSheet
        visible={form.sheet.open}
        onClose={handleCloseAll}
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
            onPress={handleCloseAll}
          />
        </View>

        {/* 5 列 × 最多 2 行左右分页分类网格（高度恒定） */}
        <RecordCategoryGrid
          type={form.type}
          categories={catList}
          selectedCat={form.cat}
          onSelectCat={form.handleSelectCat}
          onPressAdd={handleOpenAddCat}
          onLongPressCustomCat={handleLongPressCustomCat}
        />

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

      <AddCategorySheet
        visible={form.sheet.open && addCatOpen}
        type={form.type}
        onClose={() => setAddCatOpen(false)}
        onCreated={handleCategoryCreated}
      />
    </>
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
