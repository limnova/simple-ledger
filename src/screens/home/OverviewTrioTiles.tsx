import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { CatIcon } from '../../components/icons/CatIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { MoneyText } from '../../components/ui/MoneyText';
import {
  categoryColorPresets,
  colors,
  radius,
  shadows,
} from '../../theme/tokens';
import type { HomeTrioStats } from './useHomeStats';

interface SparkBarsProps {
  values: number[];
}

function SparkBars({ values }: SparkBarsProps) {
  const max = Math.max(...values, 1);
  return (
    <View style={styles.sparkWrap}>
      {values.map((v, i) => {
        const isHot = i === values.length - 1 && v > 0;
        const pct = Math.max(10, Math.round((v / max) * 100));
        return (
          <View
            key={i}
            style={[
              styles.sparkBar,
              { height: `${pct}%` },
              isHot && styles.sparkBarHot,
            ]}
          />
        );
      })}
    </View>
  );
}

interface OverviewTrioTilesProps {
  trio: HomeTrioStats;
  onPressToday: () => void;
  onPressWeek: () => void;
  onPressYear: () => void;
}

export function OverviewTrioTiles({
  trio,
  onPressToday,
  onPressWeek,
  onPressYear,
}: OverviewTrioTilesProps) {
  const { width, fontScale } = useWindowDimensions();
  const compact = width / fontScale < 380;
  const tiles = [
    {
      title: '今天',
      icon: 'calendar',
      preset: categoryColorPresets[6],
      out: trio.todayOut,
      income: trio.todayIn,
      bars: trio.sparkToday,
      onPress: onPressToday,
    },
    {
      title: '本周',
      icon: 'week',
      preset: categoryColorPresets[3],
      out: trio.weekOut,
      income: trio.weekIn,
      bars: trio.sparkWeek,
      onPress: onPressWeek,
    },
    {
      title: '本年',
      icon: 'yen',
      preset: categoryColorPresets[1],
      out: trio.yearOut,
      income: trio.yearIn,
      bars: trio.sparkYear,
      onPress: onPressYear,
    },
  ];
  const showSparks = tiles.some(tile => tile.bars.some(value => value > 0));
  return (
    <View style={styles.trio}>
      {tiles.map(tile => (
        <AppPressable
          key={tile.title}
          onPress={tile.onPress}
          accessibilityRole="button"
          style={[styles.trioTile, compact && styles.compactTile, shadows.card]}
          pressedStyle={styles.tilePressed}
        >
          <View style={styles.tileHead}>
            <CatIcon
              name={tile.icon}
              {...tile.preset}
              size={compact ? 20 : 24}
            />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.tileTitle, compact && styles.compactTitle]}
            >
              {tile.title}支出
            </Text>
          </View>
          <MoneyText
            cents={tile.out}
            short={tile.out >= 1000000}
            style={styles.tileOut}
            maskColor={colors.expense}
            maskMinHeight={28}
          />
          <View style={styles.tileInRow}>
            <Text style={styles.tileInLabel}>收入 </Text>
            <MoneyText
              cents={tile.income}
              short={tile.income >= 1000000}
              style={styles.tileInNum}
              maskColor={colors.income}
              maskDotSize={3.5}
            />
          </View>
          {showSparks && <SparkBars values={tile.bars} />}
        </AppPressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  trio: {
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
  },
  trioTile: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 12,
    gap: 4,
    overflow: 'hidden',
  },
  compactTile: { paddingHorizontal: 8 },
  tilePressed: {
    transform: [{ scale: 0.97 }],
  },
  tileHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tileTitle: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  compactTitle: { fontSize: 12 },
  tileOut: {
    fontSize: 24,
    lineHeight: 28,
    color: colors.expense,
  },
  tileInRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 20,
  },
  tileInLabel: {
    fontSize: 12,
    color: colors.ink2,
  },
  tileInNum: {
    flexShrink: 1,
    fontSize: 14,
    color: colors.income,
  },
  sparkWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 20,
    marginTop: 4,
  },
  sparkBar: {
    flex: 1,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    borderBottomLeftRadius: 1,
    borderBottomRightRadius: 1,
    backgroundColor: '#c6ece5',
    minHeight: 2,
  },
  sparkBarHot: {
    backgroundColor: colors.expense,
  },
});
