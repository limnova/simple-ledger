import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { NumText } from '../../components/ui/NumText';
import { colors, heatmapLevel, textStyles } from '../../theme/tokens';
import type { HeatCellData } from './useMeStats';

interface ActivityHeatmapCardProps {
  heatmapCols: HeatCellData[][];
  today: string;
  onSelectDay: (date: string) => void;
}

function ActivityHeatmapCardImpl({
  heatmapCols,
  today,
  onSelectDay,
}: ActivityHeatmapCardProps) {
  return (
    <Card style={styles.sectionCard}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>记账日历</Text>
        <NumText style={styles.cardSub}>近 12 周 · 点按查看当天流水</NumText>
      </View>

      <View style={styles.heatGrid}>
        <View style={styles.days}>
          {['一', '', '三', '', '五', '', '日'].map((label, index) => (
            <View key={index} style={styles.day}>
              <Text
                adjustsFontSizeToFit
                numberOfLines={1}
                style={styles.legendText}
              >
                {label}
              </Text>
            </View>
          ))}
        </View>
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
                  accessibilityRole="button"
                  onPress={() => onSelectDay(cell.date)}
                  style={[
                    styles.heatCell,
                    cell.date === today && styles.today,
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
        <NumText style={styles.span}>
          {heatmapCols[0][0].date.slice(5)} 至 {today.slice(5)}
        </NumText>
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
  days: { width: 16, gap: 4 },
  day: { flex: 1, justifyContent: 'center' },
  today: { borderWidth: 1, borderColor: colors.coralDeep },
  span: { ...textStyles.caption, marginRight: 'auto' },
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
