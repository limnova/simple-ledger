import React, { useState } from 'react';
import { Text, View, type LayoutChangeEvent } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { cn } from '../../utils/cn';
import { triggerHaptic } from '../../utils/haptics';
import { AppPressable } from '../ui/AppPressable';
import { MoneyText } from '../ui/MoneyText';
import { NumText } from '../ui/NumText';

export interface YearBarChartProps {
  /** 12 个月的金额数组（单位：分） */
  monthlyValues: number[];
  type: RecordType;
}

const CHART_HEIGHT = 184;
const BAR_MAX_HEIGHT = 122;

const BAR_STYLE = {
  width: '100%',
  borderTopLeftRadius: 6,
  borderTopRightRadius: 6,
  borderBottomLeftRadius: 2,
  borderBottomRightRadius: 2,
  minHeight: 2,
} as const;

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
    <View className="h-[184px] mt-s3 relative" onLayout={handleLayout}>
      <View className="flex-1 flex-row items-end pt-[28px] gap-s1">
        {monthlyValues.map((val, idx) => {
          const barHeight = Math.max(
            (val / maxVal) * BAR_MAX_HEIGHT,
            val > 0 ? 4 : 2,
          );
          const isDim = selectedMonth !== null && selectedMonth !== idx;
          return (
            <AppPressable
              key={idx}
              className="flex-1 h-full items-center justify-end gap-s1"
              pressedClassName="opacity-70"
              accessibilityLabel={`${idx + 1}月${word}`}
              accessibilityState={{ selected: selectedMonth === idx }}
              onPress={() => {
                triggerHaptic('selection');
                setSelectedMonth(prev => (prev === idx ? null : idx));
              }}>
              <View
                className={cn(
                  'w-full max-w-[16px] items-center justify-end',
                  isDim && 'opacity-35',
                )}>
                <LinearGradient
                  colors={gradientColors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={[BAR_STYLE, { height: barHeight }]}
                />
              </View>
              <NumText className="text-[11px] text-ink-3 font-num-regular">
                {idx + 1}月
              </NumText>
            </AppPressable>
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
          className="absolute flex-row items-center bg-ink px-s2 py-s1 rounded-lg"
          style={{ left: tipLeft, top: tipTop }}>
          <View
            className="w-[6px] h-[6px] rounded-full mr-s1"
            style={{ backgroundColor: color }}
          />
          <Text className="text-white text-[12px] leading-4">
            {selectedMonth + 1}月{word}{' '}
          </Text>
          <MoneyText
            cents={activeVal}
            className="text-white text-[12px] leading-4"
            maskVariant="light"
            maskColor="#ffffff"
            maskDotSize={4}
          />
        </View>
      ) : null}
    </View>
  );
}
