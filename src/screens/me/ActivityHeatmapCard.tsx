import React from 'react';
import { Text, View } from 'react-native';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { heatmapLevel } from '../../domain/ledger';
import { colors } from '../../theme/tokens';
import type { YearMonth } from '../../utils/ledger';
import type { HeatCellData } from './useMeStats';

const HEAT_CELL_PRESSED = { transform: [{ scale: 0.86 }] } as const;

interface ActivityHeatmapCardProps {
  heatmapCols: HeatCellData[][];
  onSelectMonth: (mo: YearMonth) => void;
}

function ActivityHeatmapCardImpl({
  heatmapCols,
  onSelectMonth,
}: ActivityHeatmapCardProps) {
  return (
    <Card className="mx-s4 mt-s3">
      <View className="flex-row items-center justify-between gap-s2">
        <Text className="text-title font-semibold text-ink">记账热力图</Text>
        <Text className="text-[12px] text-ink-3">近 12 周 · 点击月份查看流水</Text>
      </View>

      <View className="flex-row gap-[5px] mt-s3">
        {heatmapCols.map((col, wIdx) => (
          <View key={wIdx} className="flex-1 gap-[5px]">
            {col.map(cell => {
              if (cell.isFuture) {
                return <View key={cell.date} className="w-full aspect-square opacity-0" />;
              }
              const lv = heatmapLevel(cell.count);
              return (
                <AppPressable
                  key={cell.date}
                  accessibilityLabel={`${cell.date} ${cell.count} 笔`}
                  onPress={() => {
                    const [y, m] = cell.date.split('-').map(Number);
                    onSelectMonth({ y, m });
                  }}
                  className="w-full aspect-square rounded-[5px]"
                  style={{ backgroundColor: colors.heatmap[lv] }}
                  pressedStyle={HEAT_CELL_PRESSED}
                />
              );
            })}
          </View>
        ))}
      </View>

      <View className="flex-row items-center justify-end gap-s1 mt-s3">
        <Text className="text-[11px] text-ink-3">少</Text>
        {colors.heatmap.map((bg, i) => (
          <View
            key={i}
            className="w-[10px] h-[10px] rounded-[3px]"
            style={{ backgroundColor: bg }}
          />
        ))}
        <Text className="text-[11px] text-ink-3">多</Text>
      </View>
    </Card>
  );
}

export const ActivityHeatmapCard = React.memo(ActivityHeatmapCardImpl);
