import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { MoneyText } from '../../components/ui/MoneyText';
import { colors, textStyles, typography } from '../../theme/tokens';
import type { HomeTrioStats } from './useHomeStats';

interface OverviewTrioTilesProps {
  trio: HomeTrioStats;
  onPressToday: () => void;
  onPressWeek: () => void;
  onPressYear: () => void;
}
export function OverviewTrioTiles({
  trio,
  onPressToday,
  onPressWeek,
  onPressYear,
}: OverviewTrioTilesProps) {
  const { width, fontScale } = useWindowDimensions();
  const narrow = width / fontScale < 320;
  const periods = [
    {
      label: '今天',
      out: trio.todayOut,
      income: trio.todayIn,
      onPress: onPressToday,
    },
    {
      label: '本周',
      out: trio.weekOut,
      income: trio.weekIn,
      onPress: onPressWeek,
    },
    {
      label: '本年',
      out: trio.yearOut,
      income: trio.yearIn,
      onPress: onPressYear,
    },
  ];
  return (
    <Card style={[styles.card, narrow && styles.stacked]}>
      {periods.map(({ label, out, income, onPress }, index) => (
        <AppPressable
          key={label}
          accessibilityRole="button"
          style={[
            narrow ? styles.row : styles.column,
            index > 0 && !narrow && styles.divider,
          ]}
          onPress={onPress}
          pressedStyle={styles.pressed}
        >
          <View style={styles.head}>
            <Text style={styles.label}>{label}支出</Text>
            <UiIcon name="chevron-right" size={16} color={colors.ink3} />
          </View>
          <MoneyText
            cents={out}
            short={out >= 1000000}
            style={styles.out}
            maskColor={colors.expense}
            maskMinHeight={28}
          />
          <View style={styles.head}>
            <Text style={styles.label}>收入</Text>
            <MoneyText
              cents={income}
              short={income >= 1000000}
              style={styles.income}
              maskColor={colors.income}
              maskMinHeight={20}
              maskDotSize={3.5}
            />
          </View>
        </AppPressable>
      ))}
    </Card>
  );
}
const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 4,
    flexDirection: 'row',
  },
  stacked: {
    flexDirection: 'column',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  column: { flex: 1, paddingHorizontal: 12, gap: 4 },
  divider: { borderLeftColor: colors.line, borderLeftWidth: 1 },
  head: { flexDirection: 'row', gap: 4, alignItems: 'center', flexShrink: 1 },
  label: { ...textStyles.caption, color: colors.ink2 },
  out: {
    fontSize: typography.numeral.lg,
    lineHeight: 28,
    color: colors.expense,
    flexShrink: 1,
  },
  income: {
    fontSize: typography.numeral.sm,
    lineHeight: 20,
    color: colors.income,
    flexShrink: 1,
  },
  pressed: { opacity: 0.7 },
});
