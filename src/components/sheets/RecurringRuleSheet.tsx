import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTodayKey } from '../../hooks/useTodayKey';
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore, type RecurringSheetState } from '../../store/useUiStore';
import { colors, layout, radius, typography } from '../../theme/tokens';
import type {
  RecordType,
  RecurringFrequency,
  RecurringRule,
} from '../../types/ledger';
import { getCategoriesForType } from '../../utils/ledger';
import { FREQUENCY_OPTIONS } from '../../utils/recurring';
import { CategoryBadge } from '../icons/CategoryBadge';
import { AppPressable } from '../ui/AppPressable';
import { GradientButton } from '../ui/GradientButton';
import { NumText } from '../ui/NumText';
import { BaseSheet } from './BaseSheet';

const WEEKDAY_CHOICES: readonly { day: number; label: string }[] = [
  { day: 1, label: '一' },
  { day: 2, label: '二' },
  { day: 3, label: '三' },
  { day: 4, label: '四' },
  { day: 5, label: '五' },
  { day: 6, label: '六' },
  { day: 0, label: '日' },
];

function RecurringRuleSheetContent({
  editRule,
  preset,
  onClose,
}: {
  editRule: RecurringRule | null;
  preset?: RecurringSheetState['preset'];
  onClose: () => void;
}) {
  const { today } = useTodayKey();
  const customCategories = useLedgerStore(s => s.customCategories);
  const addRecurringRule = useLedgerStore(s => s.addRecurringRule);
  const updateRecurringRule = useLedgerStore(s => s.updateRecurringRule);
  const deleteRecurringRule = useLedgerStore(s => s.deleteRecurringRule);
  const syncRecurringRecords = useLedgerStore(s => s.syncRecurringRecords);

  const showToast = useUiStore(s => s.showToast);
  const showConfirm = useUiStore(s => s.showConfirm);

  const initialType: RecordType = editRule?.type ?? preset?.type ?? 'expense';
  const [type, setType] = useState<RecordType>(initialType);
  const [cat, setCat] = useState<string>(
    editRule?.cat ?? preset?.cat ?? (initialType === 'expense' ? 'transport' : 'salary'),
  );
  const [amountStr, setAmountStr] = useState<string>(() => {
    const cents = editRule?.amount ?? preset?.amount ?? 0;
    return cents > 0 ? String(cents / 100) : '';
  });
  const [note, setNote] = useState<string>(
    editRule?.note ?? preset?.note ?? '',
  );
  const [frequency, setFrequency] = useState<RecurringFrequency>(
    editRule?.frequency ?? preset?.frequency ?? 'workdays',
  );
  const [weekdays, setWeekdays] = useState<number[]>(
    editRule?.weekdays ?? preset?.weekdays ?? [1, 2, 3, 4, 5],
  );
  const [dayOfMonthStr, setDayOfMonthStr] = useState<string>(
    String(
      editRule?.dayOfMonth ?? preset?.dayOfMonth ?? Number(today.slice(8, 10)),
    ),
  );

  const catList = useMemo(
    () => getCategoriesForType(type, customCategories),
    [customCategories, type],
  );

  const handleSelectType = useCallback(
    (nextType: RecordType) => {
      if (nextType === type) {
        return;
      }
      setType(nextType);
      const list = getCategoriesForType(nextType, customCategories);
      if (list.length > 0) {
        setCat(list[0].key);
      }
    },
    [customCategories, type],
  );

  const handleToggleWeekday = useCallback((day: number) => {
    setWeekdays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day],
    );
  }, []);

  const handleSave = useCallback(() => {
    const cents = Math.round((parseFloat(amountStr) || 0) * 100);
    if (cents <= 0) {
      showToast('请输入大于 0 的固定金额');
      return;
    }
    if (frequency === 'weekly' && weekdays.length === 0) {
      showToast('请至少选择一个星期');
      return;
    }
    const parsedDay = Math.min(
      31,
      Math.max(1, parseInt(dayOfMonthStr, 10) || 1),
    );

    const payload = {
      type,
      cat,
      amount: cents,
      note: note.trim(),
      frequency,
      weekdays: frequency === 'weekly' ? weekdays : undefined,
      dayOfMonth: frequency === 'monthly' ? parsedDay : undefined,
      startDate: editRule?.startDate ?? today,
      enabled: editRule?.enabled ?? true,
    };

    if (editRule) {
      updateRecurringRule(editRule.id, payload);
      onClose();
      showToast('固定账单已更新（不影响历史账单）');
      return;
    }

    addRecurringRule(payload);
    const added = syncRecurringRecords(today);
    onClose();
    showToast(
      added > 0 ? '已保存并自动记入今日账单' : '固定账单已保存，到期将自动记账',
    );
  }, [
    addRecurringRule,
    amountStr,
    cat,
    dayOfMonthStr,
    editRule,
    frequency,
    note,
    onClose,
    showToast,
    syncRecurringRecords,
    today,
    type,
    updateRecurringRule,
    weekdays,
  ]);

  const handleDelete = useCallback(() => {
    if (!editRule) {
      return;
    }
    showConfirm({
      title: '删除固定账单',
      text: '删除后不再自动记账，已生成的历史账单会被保留。',
      confirmLabel: '删除',
      onConfirm: () => {
        deleteRecurringRule(editRule.id);
        onClose();
        showToast('已删除固定账单');
      },
    });
  }, [deleteRecurringRule, editRule, onClose, showConfirm, showToast]);

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      style={styles.scroll}>
      <BaseSheet.Header
        title={editRule ? '编辑固定账单' : '新增固定账单'}
        onClose={onClose}
      />

      {/* 支出 / 收入切换 */}
      <View style={styles.segWrap}>
        {(['expense', 'income'] as const).map(item => {
          const active = type === item;
          return (
            <AppPressable
              key={item}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              onPress={() => handleSelectType(item)}
              style={[
                styles.segItem,
                active
                  ? item === 'expense'
                    ? styles.segActiveExpense
                    : styles.segActiveIncome
                  : null,
              ]}>
              <Text
                style={[styles.segText, active ? styles.segTextActive : null]}>
                {item === 'expense' ? '支出' : '收入'}
              </Text>
            </AppPressable>
          );
        })}
      </View>

      {/* 固定金额 */}
      <View style={styles.amountBox}>
        <NumText
          style={[
            styles.currency,
            type === 'expense' ? styles.expenseText : styles.incomeText,
          ]}>
          ¥
        </NumText>
        <TextInput
          value={amountStr}
          onChangeText={setAmountStr}
          keyboardType="decimal-pad"
          placeholder="0.00"
          placeholderTextColor={colors.ink3}
          style={[
            styles.amountInput,
            type === 'expense' ? styles.expenseText : styles.incomeText,
          ]}
        />
      </View>

      {/* 备注名称 */}
      <Text style={styles.fieldLabel}>名称 / 备注</Text>
      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="例如：上下班公交、早餐、房租"
        placeholderTextColor={colors.ink3}
        maxLength={24}
        style={styles.noteInput}
      />

      {/* 分类选择 */}
      <Text style={styles.fieldLabel}>分类</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catScroll}>
        {catList.map(item => {
          const selected = item.key === cat;
          return (
            <AppPressable
              key={item.key}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => setCat(item.key)}
              style={styles.catItem}>
              <CategoryBadge
                name={item.icon}
                color={item.color}
                fill={item.fill}
                selected={selected}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.catName,
                  selected ? { color: item.color } : null,
                ]}>
                {item.name}
              </Text>
            </AppPressable>
          );
        })}
      </ScrollView>

      {/* 重复频率 */}
      <Text style={styles.fieldLabel}>自动记账周期</Text>
      <View style={styles.freqWrap}>
        {FREQUENCY_OPTIONS.map(opt => {
          const active = frequency === opt.key;
          return (
            <AppPressable
              key={opt.key}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              onPress={() => setFrequency(opt.key)}
              style={[styles.freqChip, active ? styles.freqChipActive : null]}
              pressedStyle={styles.pressedOpacity}>
              <Text
                style={[
                  styles.freqChipText,
                  active ? styles.freqChipTextActive : null,
                ]}>
                {opt.label}
              </Text>
            </AppPressable>
          );
        })}
      </View>

      {frequency === 'workdays' ? (
        <Text style={styles.helperText}>
          自动联动日历：跳过法定节假日与周末，包含调休补班及你手动调整的休/班。
        </Text>
      ) : null}

      {frequency === 'weekly' ? (
        <View style={styles.weekRow}>
          {WEEKDAY_CHOICES.map(item => {
            const active = weekdays.includes(item.day);
            return (
              <AppPressable
                key={item.day}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: active }}
                onPress={() => handleToggleWeekday(item.day)}
                style={[styles.weekBtn, active ? styles.weekBtnActive : null]}>
                <Text
                  style={[
                    styles.weekBtnText,
                    active ? styles.weekBtnTextActive : null,
                  ]}>
                  {item.label}
                </Text>
              </AppPressable>
            );
          })}
        </View>
      ) : null}

      {frequency === 'monthly' ? (
        <View style={styles.monthDayRow}>
          <Text style={styles.monthDayLabel}>每月第</Text>
          <TextInput
            value={dayOfMonthStr}
            onChangeText={setDayOfMonthStr}
            keyboardType="number-pad"
            maxLength={2}
            style={styles.monthDayInput}
          />
          <Text style={styles.monthDayLabel}>日自动记账（月末自动顺延至最后一天）</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        {editRule ? (
          <AppPressable
            accessibilityRole="button"
            onPress={handleDelete}
            style={styles.deleteBtn}
            pressedStyle={styles.pressedOpacity}>
            <Text style={styles.deleteBtnText}>删除</Text>
          </AppPressable>
        ) : null}
        <GradientButton
          label="保存规则"
          onPress={handleSave}
          style={styles.saveBtn}
        />
      </View>
    </ScrollView>
  );
}

export function RecurringRuleSheet() {
  const sheet = useUiStore(s => s.recurringSheet);
  const closeRecurringSheet = useUiStore(s => s.closeRecurringSheet);

  return (
    <BaseSheet visible={sheet.open} onClose={closeRecurringSheet}>
      {sheet.open ? (
        <RecurringRuleSheetContent
          key={sheet.editRule?.id ?? `new-${sheet.preset?.note ?? 'blank'}`}
          editRule={sheet.editRule}
          preset={sheet.preset}
          onClose={closeRecurringSheet}
        />
      ) : null}
    </BaseSheet>
  );
}

const styles = StyleSheet.create({
  scroll: {
    maxHeight: 560,
  },
  segWrap: {
    flexDirection: 'row',
    backgroundColor: colors.fill,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: 14,
  },
  segItem: {
    flex: 1,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segActiveExpense: {
    backgroundColor: colors.expense,
  },
  segActiveIncome: {
    backgroundColor: colors.income,
  },
  segText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  segTextActive: {
    color: colors.card,
  },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.fillSoft,
    borderRadius: radius.ctrl,
    paddingHorizontal: 14,
    height: 54,
    gap: 6,
  },
  currency: {
    fontSize: 24,
  },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontFamily: typography.numFamily.semibold,
    paddingVertical: 0,
  },
  expenseText: {
    color: colors.expense,
  },
  incomeText: {
    color: colors.income,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
    marginTop: 14,
    marginBottom: 8,
  },
  noteInput: {
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.fillSoft,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.ink,
  },
  catScroll: {
    gap: 12,
    paddingVertical: 2,
  },
  catItem: {
    width: 56,
    alignItems: 'center',
    gap: 4,
  },
  catName: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
  },
  freqWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  freqChip: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  freqChipActive: {
    backgroundColor: colors.coral,
  },
  freqChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.ink2,
  },
  freqChipTextActive: {
    color: colors.card,
  },
  helperText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.ink3,
    marginTop: 8,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 6,
  },
  weekBtn: {
    flex: 1,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekBtnActive: {
    backgroundColor: colors.peachBg,
    borderWidth: 1,
    borderColor: colors.coral,
  },
  weekBtnText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.ink2,
  },
  weekBtnTextActive: {
    color: colors.coralDeep,
  },
  monthDayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  monthDayLabel: {
    fontSize: 12,
    color: colors.ink2,
    flexShrink: 1,
  },
  monthDayInput: {
    width: 48,
    height: 36,
    borderRadius: radius.ctrl,
    backgroundColor: colors.fillSoft,
    textAlign: 'center',
    fontSize: 16,
    fontFamily: typography.numFamily.semibold,
    color: colors.ink,
    paddingVertical: 0,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
    marginBottom: 8,
  },
  deleteBtn: {
    height: layout.buttonHeight,
    paddingHorizontal: 18,
    borderRadius: radius.ctrl,
    backgroundColor: colors.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.danger,
  },
  saveBtn: {
    flex: 1,
  },
  pressedOpacity: {
    opacity: 0.78,
  },
});
