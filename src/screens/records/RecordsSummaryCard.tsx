import React, { useCallback } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { CircleButton } from '../../components/ui/CircleButton';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors, layout, radius, textStyles, typography } from '../../theme/tokens';

interface SummaryProps {
  label: string;
  count: number;
  expense: number;
  income: number;
  canAdvance: boolean;
  onShiftMonth?: (delta: number) => void;
  calendarOpen?: boolean;
  onToggleCalendar?: () => void;
}

function RecordsSummaryCardInner({
  label,
  count,
  expense,
  income,
  canAdvance,
  onShiftMonth,
  calendarOpen,
  onToggleCalendar,
}: SummaryProps) {
  const { width, fontScale } = useWindowDimensions();
  const balance = income - expense;
  const stacked =
    width / fontScale < 310 || Math.max(expense, income) >= 10000000;

  const handlePrev = useCallback(() => onShiftMonth?.(-1), [onShiftMonth]);
  const handleNext = useCallback(() => onShiftMonth?.(1), [onShiftMonth]);

  const balanceMaskColor = balance < 0 ? colors.danger : colors.ink;
  const balanceTextStyle =
    balance < 0 ? styles.valueDanger : styles.valueNeutral;
  const itemStyle = stacked ? styles.listRow : styles.cell;

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        {onShiftMonth ? (
          <CircleButton
            variant="fill"
            icon="chevron-left"
            accessibilityLabel="上个月"
            onPress={handlePrev}
          />
        ) : null}
        <NumText style={styles.period} numberOfLines={1} adjustsFontSizeToFit>
          {label}
        </NumText>
        {onShiftMonth ? (
          <CircleButton
            variant="fill"
            icon="chevron-right"
            accessibilityLabel="下个月"
            disabled={!canAdvance}
            onPress={handleNext}
          />
        ) : null}
        <NumText style={styles.count}>共 {count} 笔</NumText>
        {onToggleCalendar ? (
          <AppPressable
            accessibilityRole="button"
            accessibilityState={{ expanded: Boolean(calendarOpen) }}
            accessibilityLabel={calendarOpen ? '收起月历' : '展开月历'}
            hitSlop={layout.hitSlop}
            onPress={onToggleCalendar}
            style={[
              styles.calToggle,
              calendarOpen ? styles.calToggleActive : null,
            ]}
            pressedStyle={styles.calTogglePressed}>
            <UiIcon
              name="calendar-day"
              size={16}
              color={calendarOpen ? colors.coral : colors.ink2}
            />
            <Text
              style={[
                styles.calToggleText,
                calendarOpen ? styles.calToggleTextActive : null,
              ]}>
              {calendarOpen ? '收起' : '日历'}
            </Text>
          </AppPressable>
        ) : null}
      </View>
      <View style={[styles.metrics, stacked ? styles.stacked : null]}>
        <View style={itemStyle}>
          <Text style={styles.caption}>支出（元）</Text>
          <MoneyText
            cents={expense}
            maskColor={colors.expense}
            maskMinHeight={28}
            style={[styles.value, styles.valueExpense]}
          />
        </View>
        <View style={itemStyle}>
          <Text style={styles.caption}>收入（元）</Text>
          <MoneyText
            cents={income}
            maskColor={colors.income}
            maskMinHeight={28}
            style={[styles.value, styles.valueIncome]}
          />
        </View>
        <View style={itemStyle}>
          <Text style={styles.caption}>结余（元）</Text>
          <MoneyText
            cents={balance}
            maskColor={balanceMaskColor}
            maskMinHeight={28}
            style={[styles.value, balanceTextStyle]}
          />
        </View>
      </View>
    </Card>
  );
}

export const RecordsSummaryCard = React.memo(RecordsSummaryCardInner);
RecordsSummaryCard.displayName = 'RecordsSummaryCard';

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 },
  period: { fontSize: typography.numeral.md, color: colors.ink, flexShrink: 1 },
  count: { ...textStyles.label, marginLeft: 'auto' },
  calToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 30,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.fill,
  },
  calToggleActive: {
    backgroundColor: colors.peachBg,
  },
  calTogglePressed: {
    opacity: 0.78,
  },
  calToggleText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
  },
  calToggleTextActive: {
    color: colors.coral,
  },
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
  valueExpense: { color: colors.expense },
  valueIncome: { color: colors.income },
  valueDanger: { color: colors.danger },
  valueNeutral: { color: colors.ink },
});
