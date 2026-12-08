import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { getCategoriesForType } from '../../domain/categories';
import { useLedgerStore } from '../../store/useLedgerStore';
import type { CategoryMeta } from '../../types/ledger';
import { cn } from '../../utils/cn';
import { fmtMoney } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { NumText } from '../ui/NumText';
import { AiSettingsSheet } from './AiSettingsSheet';
import { BaseSheet } from './BaseSheet';
import { AddCategorySheet } from './record/AddCategorySheet';
import { ManageCategorySheet } from './record/ManageCategorySheet';
import { RecordAiInput } from './record/RecordAiInput';
import { RecordCategoryGrid } from './record/RecordCategoryGrid';
import { RecordEntrySwitch, type RecordEntryMode } from './record/RecordEntrySwitch';
import { RecordKeypad } from './record/RecordKeypad';
import { RecordMetaInputs } from './record/RecordMetaInputs';
import { useAiQuickAdd } from './record/useAiQuickAdd';
import { useRecordForm } from './record/useRecordForm';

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
  const ai = useAiQuickAdd();
  const [entryMode, setEntryMode] = useState<RecordEntryMode>('manual');
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);

  useEffect(() => {
    if (!form.sheet.open) {
      setEntryMode('manual');
      setAiSettingsOpen(false);
    }
  }, [form.sheet.open]);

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
      (customCategories[form.type] ?? []).find(c => c.key === managingCat.key) ??
      null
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

  const handleChangeEntryMode = (next: RecordEntryMode) => {
    if (next === entryMode) {
      return;
    }
    triggerHaptic('selection');
    if (next === 'ai') {
      form.handleDismissNote();
    }
    setEntryMode(next);
  };

  // 编辑已有账单时不提供 AI 模式，避免误改原记录
  const effectiveEntryMode: RecordEntryMode =
    form.sheet.mode === 'edit' ? 'manual' : entryMode;

  const handleCloseAll = () => {
    setAddCatOpen(false);
    setEditingCat(null);
    setManagingCat(null);
    setAiSettingsOpen(false);
    form.handleCloseSheet();
  };

  return (
    <>
      <BaseSheet
        visible={form.sheet.open}
        onClose={handleCloseAll}
        avoidKeyboard={
          effectiveEntryMode === 'ai' ? ai.inputFocused : form.isNoteFocused
        }
        maxHeightPct={0.96}>
        <RecordEntrySwitch
          mode={effectiveEntryMode}
          allowAi={form.sheet.mode !== 'edit'}
          type={form.type}
          onChangeMode={handleChangeEntryMode}
          onChangeType={form.handleSwitchType}
          onClose={handleCloseAll}
        />

        {effectiveEntryMode === 'ai' ? (
          <RecordAiInput
            text={ai.text}
            loading={ai.loading}
            configured={ai.isConfigured}
            onChangeText={ai.setText}
            onFocus={ai.handleFocus}
            onBlur={ai.handleBlur}
            onSubmit={ai.handleSubmit}
            onOpenSettings={() => {
              Keyboard.dismiss();
              setAiSettingsOpen(true);
            }}
          />
        ) : (
          <>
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

            {/* 金额显示（含表达式实时结果预览） */}
            <Animated.View style={[styles.amountDisplay, shakeStyle]}>
              {form.hasOperator && form.previewCents && form.previewCents > 0 ? (
                <NumText className="text-[16px] text-coral" numberOfLines={1}>
                  = ¥{fmtMoney(form.previewCents)}
                </NumText>
              ) : null}
              <View className="flex-row items-baseline gap-s1">
                <NumText className="text-[20px] text-ink-2">¥</NumText>
                <NumText
                  className={cn(
                    'text-[40px] leading-[42px] text-ink tracking-[0.5px]',
                    form.hasOperator && 'text-[32px]',
                  )}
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
          </>
        )}
      </BaseSheet>

      <AiSettingsSheet
        visible={form.sheet.open && aiSettingsOpen}
        onClose={() => setAiSettingsOpen(false)}
      />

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
  // Animated.View 不是 NativeWind 包装组件，静态布局保留在 style
  amountDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});
