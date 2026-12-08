import React, { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { catOf } from '../../domain/categories';
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import { colors } from '../../theme/tokens';
import { triggerHaptic } from '../../utils/haptics';
import { AppPressable } from '../ui/AppPressable';
import { CircleButton } from '../ui/CircleButton';
import { NumText } from '../ui/NumText';
import { BaseSheet } from './BaseSheet';

const QUICK_AMOUNTS = ['2000', '3500', '5000', '8000'];

const SAVE_SHADOW = {
  shadowColor: '#f08150',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.35,
  shadowRadius: 16,
  elevation: 4,
} as const;

const SAVE_GRADIENT = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
} as const;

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
    triggerHaptic('notificationSuccess');
    closeBudgetSheet();
    showToast(cents > 0 ? '预算已更新' : '已取消该项预算');
  };

  return (
    <BaseSheet visible={!!target} onClose={closeBudgetSheet} avoidKeyboard>
      <View className="flex-row items-center justify-between px-s4 pt-s1 pb-s2">
        <Text className="text-[16px] font-semibold text-ink">{title}</Text>
        <CircleButton
          icon="x"
          variant="fill"
          accessibilityLabel="关闭"
          onPress={closeBudgetSheet}
        />
      </View>

      <View className="flex-row items-center gap-s2 h-14 mx-s4 my-s3 px-s4 bg-bg rounded-ctrl">
        <NumText className="text-[24px] text-ink-2">¥</NumText>
        <TextInput
          value={valueStr}
          onChangeText={setValueStr}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={colors.ink3}
          selectTextOnFocus
          autoFocus={!!target}
          className="flex-1 font-num-semibold text-[32px] text-ink py-0"
        />
      </View>

      <View className="flex-row gap-s2 mx-s4">
        {QUICK_AMOUNTS.map(q => (
          <AppPressable
            key={q}
            onPress={() => {
              triggerHaptic('selection');
              setValueStr(q);
            }}
            className="flex-1 h-seg-lg rounded-ctrl bg-fill items-center justify-center"
            pressedClassName="bg-peach-bg">
            <NumText className="text-[14px] text-ink-2">{q}</NumText>
          </AppPressable>
        ))}
      </View>

      <Text className="text-[12px] text-ink-3 mx-s4 my-s3">输入 0 表示取消该项预算</Text>

      <AppPressable
        onPress={handleSave}
        className="mx-s4 mt-s1 mb-s1 h-btn rounded-ctrl overflow-hidden"
        style={SAVE_SHADOW}
        pressedClassName="opacity-90">
        <LinearGradient
          colors={[colors.peach1, colors.peach2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={SAVE_GRADIENT}>
          <Text className="text-[14px] font-semibold text-white">保存</Text>
        </LinearGradient>
      </AppPressable>
    </BaseSheet>
  );
}
