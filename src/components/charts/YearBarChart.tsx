import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, typography } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { NumText } from '../ui/NumText';
import { ChartTooltip } from './ChartTooltip';

export interface YearBarChartProps {
  /** 12 个月的金额数组（单位：分） */
  monthlyValues: number[];
  type: RecordType;
}

const CHART_HEIGHT = 184;
const BAR_MAX_HEIGHT = 122;
const INCOME_GRADIENT = ['#ff9a76', colors.income];
const EXPENSE_GRADIENT = ['#52c4b8', colors.expense];
const BAR_START = { x: 0, y: 0 };
const BAR_END = { x: 0, y: 1 };

function YearBarChartInner({ monthlyValues, type }: YearBarChartProps) {
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [width, setWidth] = useState(320);
  const [tipWidth, setTipWidth] = useState(96);

  const maxVal = useMemo(() => {
    let mv = 1;
    for (let i = 0; i < monthlyValues.length; i++) {
      if (monthlyValues[i] > mv) {
        mv = monthlyValues[i];
      }
    }
    return mv;
  }, [monthlyValues]);

  const isIncome = type === 'income';
  const color = isIncome ? colors.income : colors.expense;
  const gradientColors = isIncome ? INCOME_GRADIENT : EXPENSE_GRADIENT;
  const word = isIncome ? '收入' : '支出';

  const handleLayout = useCallback((e: LayoutChangeEvent) => {
    const nextW = e.nativeEvent.layout.width;
    if (nextW > 0) {
      setWidth(prev => (Math.abs(nextW - prev) > 1 ? nextW : prev));
    }
  }, []);

  const handleTipLayout = useCallback((e: LayoutChangeEvent) => {
    const tw = e.nativeEvent.layout.width;
    if (tw > 0) {
      setTipWidth(prev => (Math.abs(tw - prev) > 1 ? tw : prev));
    }
  }, []);

  const colWidth = width / 12;
  const activeVal =
    selectedMonth !== null ? monthlyValues[selectedMonth] ?? 0 : 0;
  const activeBarH =
    selectedMonth !== null
      ? Math.max((activeVal / maxVal) * BAR_MAX_HEIGHT, activeVal > 0 ? 4 : 2)
      : 0;
  const activeCenterX =
    selectedMonth !== null ? colWidth * selectedMonth + colWidth / 2 : 0;
  const tipLeft = Math.max(
    0,
    Math.min(width - tipWidth, activeCenterX - tipWidth / 2),
  );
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
              accessibilityRole="button"
              accessibilityLabel={`${idx + 1}月${word}`}
              style={styles.col}
              onPress={() =>
                setSelectedMonth(prev => (prev === idx ? null : idx))
              }>
              <View style={[styles.barContainer, isDim ? styles.dim : null]}>
                <LinearGradient
                  colors={gradientColors}
                  start={BAR_START}
                  end={BAR_END}
                  style={[styles.bar, { height: barHeight }]}
                />
              </View>
              <NumText style={styles.monthLabel}>{idx + 1}月</NumText>
            </Pressable>
          );
        })}
      </View>

      {selectedMonth !== null ? (
        <ChartTooltip
          left={tipLeft}
          top={tipTop}
          dotColor={color}
          label={`${selectedMonth + 1}月${word} `}
          cents={activeVal}
          onLayout={handleTipLayout}
        />
      ) : null}
    </View>
  );
}

export const YearBarChart = React.memo(YearBarChartInner);
YearBarChart.displayName = 'YearBarChart';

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
    fontSize: 12,
    color: colors.ink2,
    fontFamily: typography.numFamily.medium,
  },
});
