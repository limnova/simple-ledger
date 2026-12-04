import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DonutChart, type DonutSlice } from '../../components/charts/DonutChart';
import { CatIcon } from '../../components/icons/CatIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import type { ReportMode } from '../../store/useUiStore';
import { colors, radius } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import type { ReportRankRow } from './useReportData';

interface ReportCategoryCardProps {
  mode: ReportMode;
  type: RecordType;
  typeWord: string;
  total: number;
  count: number;
  donutSlices: DonutSlice[];
  rankRows: ReportRankRow[];
  selectedCat: string | null;
  onSelectCat: (key: string | null) => void;
  onDrillCategory: (catKey: string) => void;
}

export function ReportCategoryCard({
  mode,
  type,
  typeWord,
  total,
  count,
  donutSlices,
  rankRows,
  selectedCat,
  onSelectCat,
  onDrillCategory,
}: ReportCategoryCardProps) {
  const modeUnit = mode === 'week' ? '周' : mode === 'month' ? '月' : '年';

  return (
    <Card style={styles.sectionCard}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>分类占比</Text>
        <Text style={styles.cardSub}>点击分类可到流水筛选</Text>
      </View>

      {rankRows.length === 0 ? (
        <EmptyState
          variant="category"
          artSize={84}
          minHeight={176}
          title={`这${modeUnit}还没有${typeWord}记录`}
          subtitle="分类占比环图与消费排行会展示在这里"
        />
      ) : (
        <>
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
                  pressedStyle={!isSel ? styles.rankItemPressed : undefined}>
                  <CatIcon
                    name={item.cat.icon}
                    color={item.cat.color}
                    fill={item.cat.fill}
                    size={32}
                  />
                  <View style={styles.rankMain}>
                    <View style={styles.rankTop}>
                      <Text style={styles.rankName}>{item.cat.name}</Text>
                      <MoneyText
                        cents={item.val}
                        prefix="¥"
                        style={styles.rankAmt}
                        maskColor={colors.ink}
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
                  <NumText style={styles.rankPct}>
                    {item.pct.toFixed(1)}%
                  </NumText>
                </AppPressable>
              );
            })}
          </View>
        </>
      )}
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
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  cardSub: {
    fontSize: 12,
    color: colors.ink3,
  },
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
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  rankAmt: {
    fontSize: 14,
    color: colors.ink,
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
    fontSize: 12,
    color: colors.ink3,
    fontFamily: 'BarlowSemiCondensed-Regular',
  },
});
