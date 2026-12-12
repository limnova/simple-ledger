import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  DonutChart,
  type DonutSlice,
} from '../../components/charts/DonutChart';
import { CategoryBadge } from '../../components/icons/CategoryBadge';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors, radius, textStyles } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import type { ReportRankRow } from './useReportData';

interface ReportCategoryCardProps {
  type: RecordType;
  total: number;
  count: number;
  donutSlices: DonutSlice[];
  rankRows: ReportRankRow[];
  selectedCat: string | null;
  onSelectCat: (key: string | null) => void;
  onDrillCategory: (catKey: string) => void;
}

export function ReportCategoryCard({
  type,
  total,
  count,
  donutSlices,
  rankRows,
  selectedCat,
  onSelectCat,
  onDrillCategory,
}: ReportCategoryCardProps) {
  if (!rankRows.length) return null;

  return (
    <Card style={styles.sectionCard}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>分类占比</Text>
        <Text style={styles.cardSub}>点击分类可到流水筛选</Text>
      </View>

      <DonutChart
        slices={donutSlices}
        total={total}
        count={count}
        totalLabel={type === 'expense' ? '总支出' : '总收入'}
        selectedKey={selectedCat}
        onSelectKey={onSelectCat}
      />

      <View style={styles.rankList}>
        {rankRows.map(item => {
          const isSel = selectedCat === item.cat.key;
          return (
            <AppPressable
              key={item.cat.key}
              onPress={() => onDrillCategory(item.cat.key)}
              style={[styles.rankItem, isSel && styles.rankItemSel]}
              pressedStyle={!isSel ? styles.rankItemPressed : undefined}
            >
              <CategoryBadge
                name={item.cat.icon}
                color={item.cat.color}
                fill={item.cat.fill}
              />
              <View style={styles.rankMain}>
                <View style={styles.rankTop}>
                  <Text style={styles.rankName} numberOfLines={1}>
                    {item.cat.name}
                  </Text>
                  <MoneyText
                    cents={item.val}
                    prefix="¥"
                    style={[styles.rankAmt, { color: colors[type] }]}
                    maskVariant="pill"
                    maskColor={colors[type]}
                    maskDotSize={4}
                  />
                </View>
                <View style={styles.rankBarTrack}>
                  <View
                    style={[
                      styles.rankBarFill,
                      {
                        width: `${item.pct}%`,
                        backgroundColor: item.cat.color,
                      },
                    ]}
                  />
                </View>
              </View>
              <NumText style={styles.rankPct}>{item.pct.toFixed(1)}%</NumText>
            </AppPressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  cardTitle: textStyles.cardTitle,
  cardSub: textStyles.caption,
  rankList: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  rankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: -12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.ctrl,
  },
  rankItemSel: {
    backgroundColor: colors.peachBg,
  },
  rankItemPressed: {
    backgroundColor: colors.fillSoft,
  },
  rankMain: {
    flex: 1,
    minWidth: 0,
  },
  rankTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  rankName: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  rankAmt: {
    maxWidth: '60%',
    fontSize: 18,
  },
  rankBarTrack: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
    marginTop: 4,
    overflow: 'hidden',
  },
  rankBarFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  rankPct: {
    width: 48,
    textAlign: 'right',
    fontSize: 14,
    color: colors.ink2,
  },
});
