import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import { colors, layout, radius, typography } from '../../theme/tokens';
import { catOf } from '../../utils/ledger';
import { AppPressable } from '../ui/AppPressable';
import { GradientButton } from '../ui/GradientButton';
import { NumText } from '../ui/NumText';
import { BaseSheet } from './BaseSheet';

const QUICK_AMOUNTS = ['2000', '3500', '5000', '8000'] as const;

function BudgetEditContent({
  target,
  onClose,
}: {
  target: string;
  onClose: () => void;
}) {
  const setTotalBudget = useLedgerStore(s => s.setTotalBudget);
  const setCategoryBudget = useLedgerStore(s => s.setCategoryBudget);
  const showToast = useUiStore(s => s.showToast);

  const [valueStr, setValueStr] = useState(() => {
    const { budgets } = useLedgerStore.getState();
    const cur = target === 'total' ? budgets.total : budgets.cats[target] ?? 0;
    return cur > 0 ? String(cur / 100) : '';
  });

  const title =
    target === 'total'
      ? '设置月度总预算'
      : `设置「${catOf('expense', target, useLedgerStore.getState().customCategories).name}」预算`;

  const handleSave = useCallback(() => {
    const cents = Math.max(0, Math.round((parseFloat(valueStr) || 0) * 100));
    if (target === 'total') {
      setTotalBudget(cents);
    } else {
      setCategoryBudget(target, cents);
    }
    onClose();
    showToast(cents > 0 ? '预算已更新' : '已取消该项预算');
  }, [onClose, setCategoryBudget, setTotalBudget, showToast, target, valueStr]);

  return (
    <>
      <BaseSheet.Header title={title} onClose={onClose} />

      <View style={styles.inputRow}>
        <NumText style={styles.currency}>¥</NumText>
        <TextInput
          value={valueStr}
          onChangeText={setValueStr}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={colors.ink3}
          autoFocus
          style={styles.input}
        />
      </View>

      <View style={styles.quickRow}>
        {QUICK_AMOUNTS.map(q => (
          <AppPressable
            key={q}
            accessibilityRole="button"
            onPress={() => setValueStr(q)}
            style={styles.quickBtn}
            pressedStyle={styles.quickBtnPressed}>
            <NumText style={styles.quickText}>{q}</NumText>
          </AppPressable>
        ))}
      </View>

      <Text style={styles.tip}>输入 0 表示取消该项预算</Text>

      <GradientButton
        label="保存"
        onPress={handleSave}
        style={styles.saveWrap}
        textStyle={styles.saveText}
      />
    </>
  );
}

export function BudgetEditSheet() {
  const target = useUiStore(s => s.budgetSheetTarget);
  const closeBudgetSheet = useUiStore(s => s.closeBudgetSheet);

  return (
    <BaseSheet visible={target !== null} onClose={closeBudgetSheet} avoidKeyboard>
      {target ? (
        <BudgetEditContent key={target} target={target} onClose={closeBudgetSheet} />
      ) : null}
    </BaseSheet>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 56,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.bg,
    borderRadius: radius.ctrl,
  },
  currency: {
    fontSize: 24,
    color: colors.ink2,
  },
  input: {
    flex: 1,
    fontFamily: typography.numFamily.semibold,
    fontSize: 32,
    color: colors.ink,
    paddingVertical: 0,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 16,
  },
  quickBtn: {
    flex: 1,
    height: layout.segLgHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickBtnPressed: {
    backgroundColor: colors.peachBg,
  },
  quickText: {
    fontSize: 14,
    color: colors.ink2,
  },
  tip: {
    fontSize: 12,
    color: colors.ink3,
    marginHorizontal: 16,
    marginVertical: 12,
  },
  saveWrap: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 4,
  },
  saveText: {
    fontSize: 14,
  },
});
