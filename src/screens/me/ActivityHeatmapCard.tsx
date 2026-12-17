import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { NumText } from '../../components/ui/NumText';
import { colors, heatmapLevel, textStyles } from '../../theme/tokens';
import type { HeatCellData } from './useMeStats';

const DAY_LABELS = ['一', '', '三', '', '五', '', '日'] as const;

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
  const firstDate = heatmapCols[0]?.[0]?.date.slice(5) ?? '';

  return (
    <Card style={styles.sectionCard}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>记账日历</Text>
        <NumText style={styles.cardSub}>近 12 周 · 点按查看当天流水</NumText>
      </View>

      <View style={styles.heatGrid}>
        <View style={styles.days}>
          {DAY_LABELS.map((label, index) => (
            <View key={index} style={styles.day}>
              <Text
                adjustsFontSizeToFit
                numberOfLines={1}
                style={styles.legendText}>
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
                    cell.date === today ? styles.today : null,
                    HEAT_BG_STYLES[lv],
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
          {firstDate} 至 {today.slice(5)}
        </NumText>
        <Text style={styles.legendText}>少</Text>
        {HEAT_BG_STYLES.map((bgStyle, i) => (
          <View key={i} style={[styles.legendSwatch, bgStyle]} />
        ))}
        <Text style={styles.legendText}>多</Text>
      </View>
    </Card>
  );
}

export const ActivityHeatmapCard = React.memo(ActivityHeatmapCardImpl);
ActivityHeatmapCard.displayName = 'ActivityHeatmapCard';

const heatBg = StyleSheet.create({
  l0: { backgroundColor: colors.heatmap[0] },
  l1: { backgroundColor: colors.heatmap[1] },
  l2: { backgroundColor: colors.heatmap[2] },
  l3: { backgroundColor: colors.heatmap[3] },
  l4: { backgroundColor: colors.heatmap[4] },
});

const HEAT_BG_STYLES = [
  heatBg.l0,
  heatBg.l1,
  heatBg.l2,
  heatBg.l3,
  heatBg.l4,
] as const;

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
