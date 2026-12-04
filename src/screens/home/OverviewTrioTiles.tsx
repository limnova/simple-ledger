import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CatIcon } from '../../components/icons/CatIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { MoneyText } from '../../components/ui/MoneyText';
import { colors, radius, shadows } from '../../theme/tokens';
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
  return (
    <View style={styles.trio}>
      <AppPressable
        onPress={onPressToday}
        style={[styles.trioTile, shadows.card]}
        pressedStyle={styles.tilePressed}>
        <View style={styles.tileHead}>
          <CatIcon name="calendar" color="#2aa79b" fill="#c6ece5" size={24} />
          <Text style={styles.tileTitle}>今天</Text>
        </View>
        <MoneyText
          cents={trio.todayOut}
          style={styles.tileOut}
          maskColor={colors.expense}
          maskMinHeight={24}
        />
        <View style={styles.tileInRow}>
          <Text style={styles.tileInLabel}>收 </Text>
          <MoneyText
            cents={trio.todayIn}
            style={styles.tileInNum}
            maskColor={colors.income}
            maskDotSize={3.5}
          />
        </View>
        <SparkBars values={trio.sparkToday} />
      </AppPressable>

      <AppPressable
        onPress={onPressWeek}
        style={[styles.trioTile, shadows.card]}
        pressedStyle={styles.tilePressed}>
        <View style={styles.tileHead}>
          <CatIcon name="week" color="#4a7de0" fill="#cfe0ff" size={24} />
          <Text style={styles.tileTitle}>本周</Text>
        </View>
        <MoneyText
          cents={trio.weekOut}
          style={styles.tileOut}
          maskColor={colors.expense}
          maskMinHeight={24}
        />
        <View style={styles.tileInRow}>
          <Text style={styles.tileInLabel}>收 </Text>
          <MoneyText
            cents={trio.weekIn}
            style={styles.tileInNum}
            maskColor={colors.income}
            maskDotSize={3.5}
          />
        </View>
        <SparkBars values={trio.sparkWeek} />
      </AppPressable>

      <AppPressable
        onPress={onPressYear}
        style={[styles.trioTile, shadows.card]}
        pressedStyle={styles.tilePressed}>
        <View style={styles.tileHead}>
          <CatIcon name="yen" color="#e9932f" fill="#ffe0c2" size={24} />
          <Text style={styles.tileTitle}>本年</Text>
        </View>
        <MoneyText
          cents={trio.yearOut}
          short={Math.abs(trio.yearOut) >= 1000000}
          style={styles.tileOut}
          maskColor={colors.expense}
          maskMinHeight={24}
        />
        <View style={styles.tileInRow}>
          <Text style={styles.tileInLabel}>收 </Text>
          <MoneyText
            cents={trio.yearIn}
            short={Math.abs(trio.yearIn) >= 1000000}
            style={styles.tileInNum}
            maskColor={colors.income}
            maskDotSize={3.5}
          />
        </View>
        <SparkBars values={trio.sparkYear} />
      </AppPressable>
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
  tilePressed: {
    transform: [{ scale: 0.97 }],
  },
  tileHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tileTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
  },
  tileOut: {
    fontSize: 20,
    lineHeight: 24,
    color: colors.expense,
  },
  tileInRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 17,
  },
  tileInLabel: {
    fontSize: 12,
    color: colors.ink3,
  },
  tileInNum: {
    fontSize: 12,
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
