import React from 'react';
import { Text, View } from 'react-native';
import { CatIcon } from '../../components/icons/CatIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { MoneyText } from '../../components/ui/MoneyText';
import { colors, shadows } from '../../theme/tokens';
import { cn } from '../../utils/cn';
import type { HomeTrioStats } from './useHomeStats';

const TILE_PRESSED = { transform: [{ scale: 0.97 }] } as const;

interface SparkBarsProps {
  values: number[];
}

function SparkBars({ values }: SparkBarsProps) {
  const max = Math.max(...values, 1);
  return (
    <View className="flex-row items-end gap-[3px] h-s5 mt-s1">
      {values.map((v, i) => {
        const isHot = i === values.length - 1 && v > 0;
        const pct = Math.max(10, Math.round((v / max) * 100));
        return (
          <View
            key={i}
            className={cn(
              'flex-1 rounded-t-[2px] rounded-b-[1px] bg-[#c6ece5] min-h-[2px]',
              isHot && 'bg-expense',
            )}
            style={{ height: `${pct}%` }}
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
    <View className="flex-row gap-s2 mx-s4 mt-s3">
      <AppPressable
        onPress={onPressToday}
        className="flex-1 bg-card rounded-card p-s3 gap-s1 overflow-hidden"
        style={shadows.card}
        pressedStyle={TILE_PRESSED}>
        <View className="flex-row items-center gap-s1">
          <CatIcon name="calendar" color="#2aa79b" fill="#c6ece5" size={24} />
          <Text className="text-[12px] font-medium text-ink-2">今天</Text>
        </View>
        <MoneyText
          cents={trio.todayOut}
          className="text-num-tile text-expense"
          maskColor={colors.expense}
          maskMinHeight={24}
        />
        <View className="flex-row items-center min-h-[17px]">
          <Text className="text-[12px] text-ink-3">收 </Text>
          <MoneyText
            cents={trio.todayIn}
            className="text-[12px] text-income"
            maskColor={colors.income}
            maskDotSize={3.5}
          />
        </View>
        <SparkBars values={trio.sparkToday} />
      </AppPressable>

      <AppPressable
        onPress={onPressWeek}
        className="flex-1 bg-card rounded-card p-s3 gap-s1 overflow-hidden"
        style={shadows.card}
        pressedStyle={TILE_PRESSED}>
        <View className="flex-row items-center gap-s1">
          <CatIcon name="week" color="#4a7de0" fill="#cfe0ff" size={24} />
          <Text className="text-[12px] font-medium text-ink-2">本周</Text>
        </View>
        <MoneyText
          cents={trio.weekOut}
          className="text-num-tile text-expense"
          maskColor={colors.expense}
          maskMinHeight={24}
        />
        <View className="flex-row items-center min-h-[17px]">
          <Text className="text-[12px] text-ink-3">收 </Text>
          <MoneyText
            cents={trio.weekIn}
            className="text-[12px] text-income"
            maskColor={colors.income}
            maskDotSize={3.5}
          />
        </View>
        <SparkBars values={trio.sparkWeek} />
      </AppPressable>

      <AppPressable
        onPress={onPressYear}
        className="flex-1 bg-card rounded-card p-s3 gap-s1 overflow-hidden"
        style={shadows.card}
        pressedStyle={TILE_PRESSED}>
        <View className="flex-row items-center gap-s1">
          <CatIcon name="yen" color="#e9932f" fill="#ffe0c2" size={24} />
          <Text className="text-[12px] font-medium text-ink-2">本年</Text>
        </View>
        <MoneyText
          cents={trio.yearOut}
          short={Math.abs(trio.yearOut) >= 1000000}
          className="text-num-tile text-expense"
          maskColor={colors.expense}
          maskMinHeight={24}
        />
        <View className="flex-row items-center min-h-[17px]">
          <Text className="text-[12px] text-ink-3">收 </Text>
          <MoneyText
            cents={trio.yearIn}
            short={Math.abs(trio.yearIn) >= 1000000}
            className="text-[12px] text-income"
            maskColor={colors.income}
            maskDotSize={3.5}
          />
        </View>
        <SparkBars values={trio.sparkYear} />
      </AppPressable>
    </View>
  );
}
