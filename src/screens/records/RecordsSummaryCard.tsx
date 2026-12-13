import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Card } from '../../components/ui/Card';
import { CircleButton } from '../../components/ui/CircleButton';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors, textStyles, typography } from '../../theme/tokens';

interface SummaryProps {
  label: string;
  count: number;
  expense: number;
  income: number;
  canAdvance: boolean;
  onShiftMonth?: (delta: number) => void;
}

export function RecordsSummaryCard({
  label,
  count,
  expense,
  income,
  canAdvance,
  onShiftMonth,
}: SummaryProps) {
  const { width, fontScale } = useWindowDimensions();
  const balance = income - expense;
  const metrics = [
    { name: '支出', value: expense, tint: colors.expense },
    { name: '收入', value: income, tint: colors.income },
    {
      name: '结余',
      value: balance,
      tint: balance < 0 ? colors.danger : colors.ink,
    },
  ];
  const stacked =
    width / fontScale < 310 || Math.max(expense, income) >= 10000000;
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        {onShiftMonth && (
          <CircleButton
            variant="fill"
            icon="chevron-left"
            accessibilityLabel="上个月"
            onPress={() => onShiftMonth(-1)}
          />
        )}
        <NumText style={styles.period} numberOfLines={1} adjustsFontSizeToFit>
          {label}
        </NumText>
        {onShiftMonth && (
          <CircleButton
            variant="fill"
            icon="chevron-right"
            accessibilityLabel="下个月"
            disabled={!canAdvance}
            onPress={() => onShiftMonth(1)}
          />
        )}
        <NumText style={styles.count}>共 {count} 笔</NumText>
      </View>
      <View style={[styles.metrics, stacked && styles.stacked]}>
        {metrics.map(({ name, value, tint }) => (
          <View key={name} style={stacked ? styles.listRow : styles.cell}>
            <Text style={styles.caption}>{name}（元）</Text>
            <MoneyText
              cents={value}
              maskColor={tint}
              maskMinHeight={28}
              style={[styles.value, { color: tint }]}
            />
          </View>
        ))}
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 },
  period: { fontSize: typography.numeral.md, color: colors.ink, flexShrink: 1 },
  count: { ...textStyles.label, marginLeft: 'auto' },
  metrics: {
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 12,
    borderTopColor: colors.line,
    borderTopWidth: 1,
    gap: 8,
  },
  stacked: { flexDirection: 'column', gap: 4 },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cell: { flex: 1, gap: 4 },
  caption: { ...textStyles.caption, color: colors.ink2 },
  value: { fontSize: typography.numeral.tile, lineHeight: 28, flexShrink: 1 },
});
