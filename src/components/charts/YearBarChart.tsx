import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { MoneyText } from '../ui/MoneyText';
import { NumText } from '../ui/NumText';

export interface YearBarChartProps {
  /** 12 个月的金额数组（单位：分） */
  monthlyValues: number[];
  type: RecordType;
}

const CHART_HEIGHT = 184;
const BAR_MAX_HEIGHT = 122;

export function YearBarChart({ monthlyValues, type }: YearBarChartProps) {
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [width, setWidth] = useState(320);
  const [tipWidth, setTipWidth] = useState(96);

  const maxVal = Math.max(...monthlyValues, 1);
  const isIncome = type === 'income';
  const color = isIncome ? colors.income : colors.expense;
  const gradientColors = isIncome
    ? ['#ff9a76', colors.income]
    : ['#52c4b8', colors.expense];
  const word = isIncome ? '收入' : '支出';

  const handleLayout = (e: LayoutChangeEvent) => {
    const nextW = e.nativeEvent.layout.width;
    if (nextW > 0 && Math.abs(nextW - width) > 1) {
      setWidth(nextW);
    }
  };

  const colWidth = width / 12;
  const activeVal = selectedMonth !== null ? monthlyValues[selectedMonth] ?? 0 : 0;
  const activeBarH =
    selectedMonth !== null
      ? Math.max((activeVal / maxVal) * BAR_MAX_HEIGHT, activeVal > 0 ? 4 : 2)
      : 0;
  const activeCenterX =
    selectedMonth !== null ? colWidth * selectedMonth + colWidth / 2 : 0;
  const tipLeft = Math.max(0, Math.min(width - tipWidth, activeCenterX - tipWidth / 2));
  const tipTop = Math.max(0, CHART_HEIGHT - 22 - activeBarH - 34);

  return (
    <View style={styles.container} onLayout={handleLayout}>
      <View style={styles.barsRow}>
        {monthlyValues.map((val, idx) => {
          const barHeight = Math.max(
            (val / maxVal) * BAR_MAX_HEIGHT,
            val > 0 ? 4 : 2,
          );
          const isDim = selectedMonth !== null && selectedMonth !== idx;
          return (
            <Pressable
              key={idx}
              style={styles.col}
              onPress={() =>
                setSelectedMonth(prev => (prev === idx ? null : idx))
              }>
              <View style={[styles.barContainer, isDim && styles.dim]}>
                <LinearGradient
                  colors={gradientColors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={[styles.bar, { height: barHeight }]}
                />
              </View>
              <NumText style={styles.monthLabel}>{idx + 1}月</NumText>
            </Pressable>
          );
        })}
      </View>

      {selectedMonth !== null ? (
        <View
          pointerEvents="none"
          onLayout={e => {
            const tw = e.nativeEvent.layout.width;
            if (tw > 0 && Math.abs(tw - tipWidth) > 1) {
              setTipWidth(tw);
            }
          }}
          style={[styles.tooltip, { left: tipLeft, top: tipTop }]}>
          <View style={[styles.tipDot, { backgroundColor: color }]} />
          <Text style={styles.tipLabel}>
            {selectedMonth + 1}月{word}{' '}
          </Text>
          <MoneyText
            cents={activeVal}
            style={styles.tipValue}
            maskVariant="light"
            maskColor="#ffffff"
            maskDotSize={4}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: CHART_HEIGHT,
    marginTop: 12,
    position: 'relative',
  },
  barsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 28,
    gap: 4,
  },
  col: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barContainer: {
    width: '100%',
    maxWidth: 16,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    minHeight: 2,
  },
  dim: {
    opacity: 0.35,
  },
  monthLabel: {
    fontSize: 11,
    color: colors.ink3,
    fontFamily: 'BarlowSemiCondensed-Regular',
  },
  tooltip: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.ink,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  tipLabel: {
    color: '#ffffff',
    fontSize: 12,
    lineHeight: 16,
  },
  tipValue: {
    color: '#ffffff',
    fontSize: 12,
    lineHeight: 16,
  },
});
