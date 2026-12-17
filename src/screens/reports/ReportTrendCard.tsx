import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LineChart } from '../../components/charts/LineChart';
import { YearBarChart } from '../../components/charts/YearBarChart';
import { Card } from '../../components/ui/Card';
import { MoneyText } from '../../components/ui/MoneyText';
import type { ReportMode } from '../../store/useUiStore';
import { colors, textStyles } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';

interface ReportTrendCardProps {
  mode: ReportMode;
  type: RecordType;
  periodWord: string;
  typeWord: string;
  avgWord: string;
  total: number;
  avg: number;
  avgFloat: number;
  trendValues: number[];
  trendLabels: string[];
  trendInitIdx: number;
  monthlyValues: number[];
}

function ReportTrendCardInner({
  mode,
  type,
  periodWord,
  typeWord,
  avgWord,
  total,
  avg,
  avgFloat,
  trendValues,
  trendLabels,
  trendInitIdx,
  monthlyValues,
}: ReportTrendCardProps) {
  const trendColor = type === 'expense' ? colors.expense : colors.income;

  return (
    <Card style={styles.sectionCard}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>
          {periodWord}
          {typeWord}趋势
        </Text>
        {mode === 'year' && total > 0 ? (
          <View style={styles.cardSubRow}>
            <Text style={styles.cardSub}>{avgWord} </Text>
            <MoneyText
              cents={avg}
              short
              prefix="¥"
              style={styles.cardSubNum}
              maskColor={colors.ink3}
              maskDotSize={3.5}
            />
          </View>
        ) : null}
      </View>

      {mode === 'year' ? (
        <YearBarChart monthlyValues={monthlyValues} type={type} />
      ) : (
        <LineChart
          values={trendValues}
          labels={trendLabels}
          color={trendColor}
          word={typeWord}
          initialIndex={trendInitIdx}
          avg={avgFloat}
          idPrefix={`rpt-${mode}-${type}`}
        />
      )}
    </Card>
  );
}

export const ReportTrendCard = React.memo(ReportTrendCardInner);
ReportTrendCard.displayName = 'ReportTrendCard';

const styles = StyleSheet.create({
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: textStyles.cardTitle,
  cardSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardSub: {
    fontSize: 12,
    color: colors.ink3,
  },
  cardSubNum: {
    fontSize: 14,
    color: colors.ink2,
  },
});
