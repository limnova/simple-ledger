import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import { colors, layout, radius } from '../../theme/tokens';
import { catOf } from '../../utils/ledger';
import { AppPressable } from '../ui/AppPressable';
import { CircleButton } from '../ui/CircleButton';
import { NumText } from '../ui/NumText';
import { BaseSheet } from './BaseSheet';

const QUICK_AMOUNTS = ['2000', '3500', '5000', '8000'];

export function BudgetEditSheet() {
  const budgets = useLedgerStore(s => s.budgets);
  const customCategories = useLedgerStore(s => s.customCategories);
  const setTotalBudget = useLedgerStore(s => s.setTotalBudget);
  const setCategoryBudget = useLedgerStore(s => s.setCategoryBudget);

  const target = useUiStore(s => s.budgetSheetTarget);
  const closeBudgetSheet = useUiStore(s => s.closeBudgetSheet);
  const showToast = useUiStore(s => s.showToast);

  const [valueStr, setValueStr] = useState('');

  useEffect(() => {
    if (!target) {
      return;
    }
    const cur =
      target === 'total' ? budgets.total : budgets.cats[target] ?? 0;
    setValueStr(cur > 0 ? String(cur / 100) : '');
  }, [budgets.cats, budgets.total, target]);

  const title =
    !target || target === 'total'
      ? '设置月度总预算'
      : `设置「${catOf('expense', target, customCategories).name}」预算`;

  const handleSave = () => {
    if (!target) {
      return;
    }
    const cents = Math.max(0, Math.round((parseFloat(valueStr) || 0) * 100));
    if (target === 'total') {
      setTotalBudget(cents);
    } else {
      setCategoryBudget(target, cents);
    }
    closeBudgetSheet();
    showToast(cents > 0 ? '预算已更新' : '已取消该项预算');
  };

  return (
    <BaseSheet visible={!!target} onClose={closeBudgetSheet} avoidKeyboard>
      <View style={styles.head}>
        <Text style={styles.title}>{title}</Text>
        <CircleButton
          icon="x"
          variant="fill"
          accessibilityLabel="关闭"
          onPress={closeBudgetSheet}
        />
      </View>

      <View style={styles.inputRow}>
        <NumText style={styles.currency}>¥</NumText>
        <TextInput
          value={valueStr}
          onChangeText={setValueStr}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={colors.ink3}
          autoFocus={!!target}
          style={styles.input}
        />
      </View>

      <View style={styles.quickRow}>
        {QUICK_AMOUNTS.map(q => (
          <AppPressable
            key={q}
            onPress={() => setValueStr(q)}
            style={styles.quickBtn}
            pressedStyle={styles.quickBtnPressed}>
            <NumText style={styles.quickText}>{q}</NumText>
          </AppPressable>
        ))}
      </View>

      <Text style={styles.tip}>输入 0 表示取消该项预算</Text>

      <AppPressable
        onPress={handleSave}
        style={styles.saveWrap}
        pressedStyle={{ opacity: 0.9 }}>
        <LinearGradient
          colors={[colors.peach1, colors.peach2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.saveBtn}>
          <Text style={styles.saveText}>保存</Text>
        </LinearGradient>
      </AppPressable>
    </BaseSheet>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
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
    fontFamily: 'BarlowSemiCondensed-SemiBold',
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
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    overflow: 'hidden',
    shadowColor: '#f08150',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 4,
  },
  saveBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
});
