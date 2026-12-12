import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { NumText } from '../../components/ui/NumText';
import { colors, heatmapLevel, textStyles } from '../../theme/tokens';
import type { YearMonth } from '../../utils/ledger';
import type { HeatCellData } from './useMeStats';

interface ActivityHeatmapCardProps {
  heatmapCols: HeatCellData[][];
  onSelectMonth: (mo: YearMonth) => void;
}

function ActivityHeatmapCardImpl({
  heatmapCols,
  onSelectMonth,
}: ActivityHeatmapCardProps) {
  return (
    <Card style={styles.sectionCard}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>记账日历</Text>
        <NumText style={styles.cardSub}>近 12 周 · 点按查看流水</NumText>
      </View>

      <View style={styles.heatGrid}>
        {heatmapCols.map((col, wIdx) => (
          <View key={wIdx} style={styles.heatCol}>
            {col.map(cell => {
              if (cell.isFuture) {
                return <View key={cell.date} style={styles.heatCellFuture} />;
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
                  style={[
                    styles.heatCell,
                    { backgroundColor: colors.heatmap[lv] },
                  ]}
                  pressedStyle={styles.heatCellPressed}
                />
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.heatLegend}>
        <Text style={styles.legendText}>少</Text>
        {colors.heatmap.map((bg, i) => (
          <View
            key={i}
            style={[styles.legendSwatch, { backgroundColor: bg }]}
          />
        ))}
        <Text style={styles.legendText}>多</Text>
      </View>
    </Card>
  );
}

export const ActivityHeatmapCard = React.memo(ActivityHeatmapCardImpl);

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
  cardSub: { fontSize: 12, lineHeight: 18, color: colors.ink2 },
  heatGrid: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 12,
  },
  heatCol: {
    flex: 1,
    gap: 4,
  },
  heatCell: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 4,
  },
  heatCellPressed: {
    transform: [{ scale: 0.86 }],
  },
  heatCellFuture: {
    width: '100%',
    aspectRatio: 1,
    opacity: 0,
  },
  heatLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 12,
  },
  legendText: textStyles.caption,
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
});
