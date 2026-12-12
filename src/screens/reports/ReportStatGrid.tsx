import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/ui/Card';
import { UiIcon } from '../../components/icons/UiIcon';
import { AmountMask, MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { fmtMoney } from '../../utils/format';

interface ReportStatGridProps {
  periodWord: string;
  typeWord: string;
  cmpWord: string;
  avgWord: string;
  type: RecordType;
  total: number;
  avg: number;
  delta: number;
  balance: number;
  privacy: boolean;
}

export function ReportStatGrid({
  periodWord,
  typeWord,
  cmpWord,
  avgWord,
  type,
  total,
  avg,
  delta,
  balance,
  privacy,
}: ReportStatGridProps) {
  const isDeltaGood = type === 'expense' ? delta <= 0 : delta >= 0;
  const deltaTextStyle =
    delta === 0 ? undefined : isDeltaGood ? styles.valueOk : styles.valueDanger;
  const deltaSign = delta > 0 ? '+' : delta < 0 ? '-' : '';

  return (
    <Card style={styles.statGridCard}>
      <View style={styles.statRow}>
        <View
          style={[styles.statCell, styles.statCellLeft, styles.statCellTop]}
        >
          <View style={styles.statLabelRow}>
            <UiIcon
              name={type === 'expense' ? 'trend-down' : 'trend-up'}
              color={colors[type]}
              size={16}
            />
            <Text style={styles.statLabel}>
              {periodWord}
              {typeWord}
            </Text>
          </View>
          <MoneyText
            cents={total}
            prefix="¥"
            style={[styles.statValue, { color: colors[type] }]}
            maskColor={colors[type]}
            maskMinHeight={28}
          />
        </View>

        <View
          style={[styles.statCell, styles.statCellRight, styles.statCellTop]}
        >
          <View style={styles.statLabelRow}>
            <UiIcon
              name={avgWord === '日均' ? 'calendar-day' : 'calendar-yen'}
              size={16}
            />
            <Text style={styles.statLabel}>
              {avgWord}
              {typeWord}
            </Text>
          </View>
          <MoneyText
            cents={avg}
            prefix="¥"
            style={styles.statValue}
            maskColor={colors.ink}
            maskMinHeight={28}
          />
        </View>
      </View>

      <View style={styles.statRow}>
        <View style={[styles.statCell, styles.statCellLeft]}>
          <View style={styles.statLabelRow}>
            <UiIcon name="chart" size={16} />
            <Text style={styles.statLabel}>
              比{cmpWord}
              {typeWord}
            </Text>
          </View>
          {privacy ? (
            <AmountMask color={colors.ink} minHeight={28} />
          ) : (
            <NumText
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.statValue, deltaTextStyle]}
            >
              {deltaSign}¥{fmtMoney(Math.abs(delta))}
            </NumText>
          )}
        </View>

        <View style={[styles.statCell, styles.statCellRight]}>
          <View style={styles.statLabelRow}>
            <UiIcon name="pie" size={16} />
            <Text style={styles.statLabel}>收支结余</Text>
          </View>
          <MoneyText
            cents={balance}
            prefix="¥"
            style={[
              styles.statValue,
              !privacy && balance < 0 && styles.valueDanger,
            ]}
            maskColor={colors.ink}
            maskMinHeight={28}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  statGridCard: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  statRow: {
    flexDirection: 'row',
  },
  statCell: {
    flex: 1,
    paddingVertical: 12,
    gap: 4,
  },
  statCellLeft: {
    borderRightWidth: 1,
    borderStyle: 'dashed',
    borderRightColor: colors.line2,
    paddingRight: 12,
  },
  statCellRight: {
    paddingLeft: 12,
  },
  statCellTop: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderBottomColor: colors.line2,
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statLabel: {
    flexShrink: 1,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink2,
  },
  statValue: {
    fontSize: 24,
    lineHeight: 28,
    color: colors.ink,
  },
  valueOk: {
    color: colors.ok,
  },
  valueDanger: {
    color: colors.danger,
  },
});
