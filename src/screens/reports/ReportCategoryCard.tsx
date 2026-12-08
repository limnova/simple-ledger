import React from 'react';
import { Text, View } from 'react-native';
import { DonutChart, type DonutSlice } from '../../components/charts/DonutChart';
import { CatIcon } from '../../components/icons/CatIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { cn } from '../../utils/cn';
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
  return (
    <Card className="mx-s4 mt-s3">
      <View className="flex-row items-center justify-between gap-s2">
        <Text className="text-title font-semibold text-ink">分类占比</Text>
        <Text className="text-[12px] text-ink-3">点击分类，查看对应流水</Text>
      </View>

      {rankRows.length === 0 ? (
        <EmptyState
          variant="category"
          artSize={84}
          minHeight={176}
          title="还没有分类占比"
          subtitle={`记一笔${type === 'expense' ? '支出' : '收入'}后，这里会显示分类占比与排行`}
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

          <View className="mt-s4 pt-s3 border-t border-line">
            {rankRows.map(item => {
              const isSel = selectedCat === item.cat.key;
              return (
                <AppPressable
                  key={item.cat.key}
                  onPress={() => onDrillCategory(item.cat.key)}
                  className={cn(
                    'flex-row items-center gap-s3 -mx-s3 py-s2 px-s3 rounded-ctrl',
                    isSel && 'bg-peach-bg',
                  )}
                  pressedClassName={!isSel ? 'bg-fill-soft' : undefined}>
                  <CatIcon
                    name={item.cat.icon}
                    color={item.cat.color}
                    fill={item.cat.fill}
                    size={32}
                  />
                  <View className="flex-1 min-w-0">
                    <View className="flex-row items-baseline justify-between gap-s2">
                      <Text className="text-[14px] font-medium text-ink">{item.cat.name}</Text>
                      <MoneyText
                        cents={item.val}
                        prefix="¥"
                        className="text-[14px] text-ink"
                        maskColor={colors.ink}
                        maskDotSize={4}
                      />
                    </View>
                    <View className="h-s1 rounded-pill bg-track mt-s1 overflow-hidden">
                      <View
                        className="h-full rounded-pill"
                        style={{
                          width: `${item.pct}%`,
                          backgroundColor: item.cat.color,
                        }}
                      />
                    </View>
                  </View>
                  <NumText className="w-12 text-right text-[12px] text-ink-3 font-num-regular">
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
