import React, { useMemo, useState } from 'react';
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
import { useLedgerStore } from '../../store/useLedgerStore';
import { colors, layout, radius, type CategoryMeta } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { fmtMoney } from '../../utils/format';
import { getCategoriesForType } from '../../utils/ledger';
import { CircleButton } from '../ui/CircleButton';
import { UiIcon } from '../icons/UiIcon';
import { NumText } from '../ui/NumText';
import { BaseSheet } from './BaseSheet';
import { AddCategorySheet } from './record/AddCategorySheet';
import { ManageCategorySheet } from './record/ManageCategorySheet';
import { RecordCategoryGrid } from './record/RecordCategoryGrid';
import { RecordKeypad } from './record/RecordKeypad';
import { RecordMetaInputs } from './record/RecordMetaInputs';
import { useRecordForm } from './record/useRecordForm';

const RECORD_TYPES: RecordType[] = ['expense', 'income'];

export function RecordSheet() {
  const reducedMotion = useReducedMotion();
  const shakeX = useSharedValue(0);
  const [addCatOpen, setAddCatOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryMeta | null>(null);
  const [managingCat, setManagingCat] = useState<CategoryMeta | null>(null);

  const customCategories = useLedgerStore(s => s.customCategories);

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

  // 确保管理面板始终读取最新分类元数据（编辑/排序后即时同步）
  const liveManagingCat = useMemo(() => {
    if (!managingCat) {
      return null;
    }
    return (
      (customCategories[form.type] ?? []).find(
        c => c.key === managingCat.key,
      ) ?? null
    );
  }, [customCategories, form.type, managingCat]);

  const handleOpenAddCat = () => {
    Keyboard.dismiss();
    form.setIsNoteFocused(false);
    setEditingCat(null);
    setAddCatOpen(true);
  };

  const handleCategoryCreated = (created: CategoryMeta) => {
    setAddCatOpen(false);
    setEditingCat(null);
    form.handleSelectCat(created.key);
  };

  const handleCategoryUpdated = () => {
    setAddCatOpen(false);
    setEditingCat(null);
  };

  const handleLongPressCustomCat = (target: CategoryMeta) => {
    Keyboard.dismiss();
    form.setIsNoteFocused(false);
    setManagingCat(target);
  };

  const handleEditFromManage = (target: CategoryMeta) => {
    setManagingCat(null);
    setEditingCat(target);
    setAddCatOpen(true);
  };

  const handleDeletedFromManage = (deletedKey: string, fallbackKey: string) => {
    setManagingCat(null);
    if (form.cat === deletedKey) {
      form.handleSelectCat(fallbackKey);
    }
  };

  const handleCloseAll = () => {
    setAddCatOpen(false);
    setEditingCat(null);
    setManagingCat(null);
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
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  hitSlop={layout.hitSlop}
                  onPress={() => form.handleSwitchType(t)}
                  style={[styles.segBtn, active && styles.segBtnActive]}>
                  <UiIcon
                    name={t === 'expense' ? 'trend-down' : 'trend-up'}
                    size={16}
                    color={active ? colors[t] : colors.ink2}
                  />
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
        <ScrollView
          style={styles.formScroll}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled>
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
        </ScrollView>

        {/* 金额显示（含表达式实时结果预览） */}
        <Animated.View style={[styles.amountDisplay, shakeStyle]}>
          {form.hasOperator && form.previewCents && form.previewCents > 0 ? (
            <NumText
              style={styles.amountPreview}
              numberOfLines={1}
              adjustsFontSizeToFit>
              = ¥{fmtMoney(form.previewCents)}
            </NumText>
          ) : null}
          <View style={styles.amountMainRow}>
            <NumText style={styles.amountCur}>¥</NumText>
            <NumText
              style={[
                styles.amountVal,
                form.hasOperator && styles.amountValExpr,
              ]}
              adjustsFontSizeToFit
              numberOfLines={1}>
              {form.amountStr}
            </NumText>
          </View>
        </Animated.View>

        {/* 4 行自绘键盘（支持加减运算；输入备注时自动折叠避让系统输入法） */}
        {!form.isNoteFocused ? (
          <RecordKeypad
            isReady={form.isReady}
            isEditMode={form.sheet.mode === 'edit'}
            hasOperator={form.hasOperator}
            onKeyPress={form.handleKeyPress}
          />
        ) : null}
      </BaseSheet>

      <AddCategorySheet
        visible={form.sheet.open && addCatOpen}
        type={form.type}
        editingCategory={editingCat}
        onClose={() => {
          setAddCatOpen(false);
          setEditingCat(null);
        }}
        onCreated={handleCategoryCreated}
        onUpdated={handleCategoryUpdated}
      />

      <ManageCategorySheet
        visible={form.sheet.open && liveManagingCat !== null}
        type={form.type}
        target={liveManagingCat}
        onClose={() => setManagingCat(null)}
        onEdit={handleEditFromManage}
        onDeleted={handleDeletedFromManage}
      />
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
    height: layout.segHeight,
    backgroundColor: colors.fill,
    borderRadius: radius.pill,
    padding: 4,
  },
  segBtn: {
    flexDirection: 'row',
    gap: 4,
    height: 28,
    paddingHorizontal: 16,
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
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  amountPreview: {
    maxWidth: '40%',
    fontSize: 16,
    color: colors.coral,
  },
  amountMainRow: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  amountCur: {
    fontSize: 20,
    color: colors.ink2,
  },
  amountVal: {
    flexShrink: 1,
    fontSize: 40,
    lineHeight: 44,
    color: colors.ink,
    letterSpacing: 0.5,
  },
  amountValExpr: {
    fontSize: 32,
  },
});
