import React, { useCallback, useEffect, useMemo } from 'react';
import {
  Keyboard,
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
import { useLedgerStore } from '../../../store/useLedgerStore';
import {
  colors,
  layout,
  radius,
  type CategoryMeta,
} from '../../../theme/tokens';
import type { RecordType } from '../../../types/ledger';
import { getCategoriesForType } from '../../../utils/ledger';
import { UiIcon } from '../../icons/UiIcon';
import { CircleButton } from '../../ui/CircleButton';
import { RecordAmountDisplay } from './RecordAmountDisplay';
import { RecordCategoryGrid } from './RecordCategoryGrid';
import { RecordKeypad } from './RecordKeypad';
import { RecordMetaInputs } from './RecordMetaInputs';
import { useRecordForm } from './useRecordForm';

const RECORD_TYPES: readonly RecordType[] = ['expense', 'income'];

export interface RecordSheetBodyProps {
  onCloseAll: () => void;
  onNoteFocusChange: (focused: boolean) => void;
  onOpenAddCat: (type: RecordType) => void;
  onLongPressCustomCat: (type: RecordType, target: CategoryMeta) => void;
  selectCatRef: React.MutableRefObject<((key: string) => void) | null>;
  selectedCatRef: React.MutableRefObject<string>;
}

/**
 * 记账面板主体（位于 BaseSheet 内部，关闭时自动卸载，避免后台持有 records/Keyboard 订阅）
 */
export function RecordSheetBody({
  onCloseAll,
  onNoteFocusChange,
  onOpenAddCat,
  onLongPressCustomCat,
  selectCatRef,
  selectedCatRef,
}: RecordSheetBodyProps) {
  const reducedMotion = useReducedMotion();
  const shakeX = useSharedValue(0);
  const customCategories = useLedgerStore(s => s.customCategories);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const triggerShake = useCallback(() => {
    if (reducedMotion) {
      return;
    }
    shakeX.value = withSequence(
      withTiming(-6, { duration: 75 }),
      withTiming(5, { duration: 75 }),
      withTiming(-3, { duration: 75 }),
      withTiming(0, { duration: 75 }),
    );
  }, [reducedMotion, shakeX]);

  const form = useRecordForm({ onEmptyAmount: triggerShake });

  useEffect(() => {
    onNoteFocusChange(form.isNoteFocused);
  }, [form.isNoteFocused, onNoteFocusChange]);

  selectCatRef.current = form.handleSelectCat;
  selectedCatRef.current = form.cat;

  const catList = useMemo(
    () => getCategoriesForType(form.type, customCategories),
    [customCategories, form.type],
  );

  const handlePressAdd = useCallback(() => {
    Keyboard.dismiss();
    form.setIsNoteFocused(false);
    onOpenAddCat(form.type);
  }, [form, onOpenAddCat]);

  const handleLongPress = useCallback(
    (target: CategoryMeta) => {
      Keyboard.dismiss();
      form.setIsNoteFocused(false);
      onLongPressCustomCat(form.type, target);
    },
    [form, onLongPressCustomCat],
  );

  return (
    <>
      <View style={styles.head}>
        <View style={styles.seg}>
          {RECORD_TYPES.map(t => {
            const active = form.type === t;
            return (
              <Pressable
                key={t}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                hitSlop={layout.hitSlop}
                onPress={() => form.handleSwitchType(t)}
                style={[styles.segBtn, active ? styles.segBtnActive : null]}>
                <UiIcon
                  name={t === 'expense' ? 'trend-down' : 'trend-up'}
                  size={16}
                  color={active ? colors[t] : colors.ink2}
                />
                <Text
                  style={[
                    styles.segText,
                    active
                      ? t === 'expense'
                        ? styles.segTextExpense
                        : styles.segTextIncome
                      : null,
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
          onPress={onCloseAll}
        />
      </View>

      <ScrollView
        style={styles.formScroll}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled>
        <RecordCategoryGrid
          type={form.type}
          categories={catList}
          selectedCat={form.cat}
          onSelectCat={form.handleSelectCat}
          onPressAdd={handlePressAdd}
          onLongPressCustomCat={handleLongPress}
        />

        <RecordMetaInputs
          date={form.date}
          today={form.today}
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
          onFocusNote={form.handleFocusNote}
          onBlurNote={form.handleBlurNote}
          onDismissNote={form.handleDismissNote}
          onSelectSuggestion={form.handleSelectSuggestion}
        />
      </ScrollView>

      <Animated.View style={shakeStyle}>
        <RecordAmountDisplay
          type={form.type}
          editing={form.sheet.mode === 'edit'}
          amountStr={form.amountStr}
          hasOperator={form.hasOperator}
          previewCents={form.previewCents}
        />
      </Animated.View>

      {!form.isNoteFocused ? (
        <RecordKeypad
          isReady={form.isReady}
          isEditMode={form.sheet.mode === 'edit'}
          hasOperator={form.hasOperator}
          onKeyPress={form.handleKeyPress}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  formScroll: { flexGrow: 0, flexShrink: 1 },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  seg: {
    flexDirection: 'row',
    minHeight: layout.buttonHeight,
    backgroundColor: colors.fill,
    borderRadius: radius.pill,
    padding: 4,
  },
  segBtn: {
    flexDirection: 'row',
    gap: 4,
    minHeight: layout.circSize,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segBtnActive: {
    backgroundColor: colors.card,
    shadowColor: colors.ink,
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
});
