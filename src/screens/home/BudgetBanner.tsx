import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CatIcon } from '../../components/icons/CatIcon';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { MoneyText } from '../../components/ui/MoneyText';
import { categoryColorPresets, colors, radius } from '../../theme/tokens';

interface BudgetBannerProps {
  totalBudget: number;
  remaining: number;
  dailyAvailable: number;
  onPress: () => void;
}

export function BudgetBanner({
  totalBudget,
  remaining,
  dailyAvailable,
  onPress,
}: BudgetBannerProps) {
  const over = totalBudget > 0 && remaining < 0;
  return (
    <AppPressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.banner, over && styles.warning]}
      pressedStyle={styles.pressed}
    >
      <CatIcon
        name="wallet"
        size={32}
        {...categoryColorPresets[over ? 7 : 0]}
      />
      {!totalBudget ? (
        <Text style={styles.title}>设置月预算</Text>
      ) : (
        <View style={styles.summary}>
          <View style={styles.item}>
            <Text style={styles.label}>{over ? '本月超支' : '预算剩余'}</Text>
            <MoneyText
              cents={remaining}
              abs
              short
              prefix="¥"
              style={[styles.amount, over && styles.danger]}
              maskMinHeight={20}
            />
          </View>
          {!over && (
            <View style={styles.item}>
              <Text style={styles.label}>日均可用</Text>
              <MoneyText
                cents={dailyAvailable}
                short
                prefix="¥"
                style={styles.amount}
                maskMinHeight={20}
              />
            </View>
          )}
        </View>
      )}
      {!totalBudget && <Text style={styles.label}>查看每天可用金额</Text>}
      <UiIcon name="chevron-right" size={16} color={colors.coralDeep} />
    </AppPressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: colors.peachBg,
    borderWidth: 1,
    borderColor: `${colors.coral}24`,
    borderRadius: radius.ctrl,
  },
  pressed: { opacity: 0.8 },
  warning: { backgroundColor: colors.dangerBg },
  title: { flex: 1, fontSize: 14, fontWeight: '500', color: colors.ink },
  label: { flexShrink: 1, fontSize: 12, color: colors.ink2 },
  summary: { flex: 1, flexDirection: 'row', gap: 8 },
  item: { flex: 1 },
  amount: { fontSize: 18, lineHeight: 20, color: colors.ink },
  danger: { color: colors.danger },
});
