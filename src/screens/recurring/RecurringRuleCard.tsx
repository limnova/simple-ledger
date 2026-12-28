import React, { useCallback } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { CategoryBadge } from '../../components/icons/CategoryBadge';
import { AppPressable } from '../../components/ui/AppPressable';
import { MoneyText } from '../../components/ui/MoneyText';
import { colors, radius, type CategoryMeta } from '../../theme/tokens';
import type { RecurringRule } from '../../types/ledger';
import { describeRecurringRule } from '../../utils/recurring';

interface RecurringRuleCardProps {
  rule: RecurringRule;
  category: CategoryMeta;
  isFirst: boolean;
  isLast: boolean;
  onPress: (rule: RecurringRule) => void;
  onToggle: (id: string) => void;
}

function RecurringRuleCardInner({
  rule,
  category,
  isFirst,
  isLast,
  onPress,
  onToggle,
}: RecurringRuleCardProps) {
  const isExpense = rule.type === 'expense';
  const amountColor = isExpense ? colors.expense : colors.income;
  const sign = isExpense ? '-' : '+';

  const handlePress = useCallback(() => onPress(rule), [onPress, rule]);
  const handleToggle = useCallback(() => onToggle(rule.id), [onToggle, rule.id]);

  return (
    <AppPressable
      accessibilityRole="button"
      accessibilityLabel={`编辑固定账单 ${rule.note || category.name}`}
      onPress={handlePress}
      style={[
        styles.row,
        !isFirst ? styles.rowBorder : null,
        isFirst ? styles.firstCorners : null,
        isLast ? styles.lastCorners : null,
        !rule.enabled ? styles.rowPaused : null,
      ]}
      pressedStyle={styles.rowPressed}>
      <CategoryBadge
        name={category.icon}
        color={category.color}
        fill={category.fill}
      />
      <View style={styles.main}>
        <View style={styles.titleLine}>
          <Text style={styles.title} numberOfLines={1}>
            {rule.note || category.name}
          </Text>
          {rule.note ? (
            <Text style={styles.catSub} numberOfLines={1}>
              {category.name}
            </Text>
          ) : null}
        </View>
        <View style={styles.metaLine}>
          <View
            style={[
              styles.freqPill,
              rule.frequency === 'workdays' ? styles.freqPillWorkday : null,
            ]}>
            <Text
              style={[
                styles.freqText,
                rule.frequency === 'workdays' ? styles.freqTextWorkday : null,
              ]}
              numberOfLines={1}>
              {describeRecurringRule(rule)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.right}>
        <MoneyText
          cents={rule.amount}
          prefix={sign}
          style={[
            styles.amount,
            isExpense ? styles.amountExpense : styles.amountIncome,
          ]}
          maskVariant="pill"
          maskColor={amountColor}
        />
        <Switch
          value={rule.enabled}
          onValueChange={handleToggle}
          accessibilityLabel={rule.enabled ? '暂停此固定账单' : '启用此固定账单'}
          trackColor={{ false: colors.line2, true: colors.peach1 }}
          thumbColor={rule.enabled ? colors.coral : colors.card}
        />
      </View>
    </AppPressable>
  );
}

export const RecurringRuleCard = React.memo(RecurringRuleCardInner);
RecurringRuleCard.displayName = 'RecurringRuleCard';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.card,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  firstCorners: {
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
  },
  lastCorners: {
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
  },
  rowPaused: {
    opacity: 0.62,
  },
  rowPressed: {
    backgroundColor: colors.fillSoft,
  },
  main: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.ink,
    flexShrink: 1,
  },
  catSub: {
    fontSize: 12,
    color: colors.ink3,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  freqPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.fill,
  },
  freqPillWorkday: {
    backgroundColor: colors.peachBg,
  },
  freqText: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.ink2,
  },
  freqTextWorkday: {
    color: colors.coralDeep,
  },
  right: {
    alignItems: 'flex-end',
    gap: 6,
  },
  amount: {
    fontSize: 18,
    lineHeight: 22,
  },
  amountExpense: {
    color: colors.expense,
  },
  amountIncome: {
    color: colors.income,
  },
});
