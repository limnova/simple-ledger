import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../../theme/tokens';
import { cn } from '../../utils/cn';
import { triggerHaptic } from '../../utils/haptics';
import { AppPressable } from '../ui/AppPressable';
import { MoneyText } from '../ui/MoneyText';
import { NumText } from '../ui/NumText';

export interface DonutSlice {
  key: string;
  name: string;
  color: string;
  value: number;
  isRest?: boolean;
}

export interface DonutChartProps {
  slices: DonutSlice[];
  total: number;
  count: number;
  totalLabel: string;
  selectedKey: string | null;
  onSelectKey: (key: string | null) => void;
}

const RADIUS = 80;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * 分类占比环图 + 图例（SPEC §4：≤6 片，Top5 + 其他，12 点顺时针，双向高亮）
 */
export function DonutChart({
  slices,
  total,
  count,
  totalLabel,
  selectedKey,
  onSelectKey,
}: DonutChartProps) {
  const gap = slices.length > 1 ? 2.5 : 0;
  let acc = 0;

  const activeSlice = selectedKey
    ? slices.find(s => s.key === selectedKey) ?? null
    : null;
  const centerLabel = activeSlice ? activeSlice.name : totalLabel;
  const centerValue = activeSlice ? activeSlice.value : total;
  const centerSub = activeSlice
    ? `${total > 0 ? ((activeSlice.value / total) * 100).toFixed(1) : '0.0'}% · 再点取消`
    : `${count} 笔`;

  const handleSelect = (key: string) => {
    triggerHaptic('selection');
    onSelectKey(selectedKey === key ? null : key);
  };

  return (
    <View className="flex-row items-center gap-s4 mt-s3">
      <View className="w-[148px] h-[148px] relative">
        <Svg width={148} height={148} viewBox="0 0 200 200">
          <Circle
            cx={100}
            cy={100}
            r={RADIUS}
            fill="none"
            stroke={colors.track}
            strokeWidth={26}
          />
          {slices.map(slice => {
            const fraction = total > 0 ? slice.value / total : 0;
            const len = Math.max(fraction * CIRCUMFERENCE - gap, 0.5);
            const dashOffset = -acc;
            acc += fraction * CIRCUMFERENCE;
            const isSelected = selectedKey === slice.key;
            const isDimmed = selectedKey !== null && !isSelected;

            return (
              <Circle
                key={slice.key}
                cx={100}
                cy={100}
                r={RADIUS}
                fill="none"
                stroke={slice.color}
                strokeWidth={isSelected ? 30 : 26}
                strokeLinecap="butt"
                strokeDasharray={[len, Math.max(CIRCUMFERENCE - len, 0)]}
                strokeDashoffset={dashOffset}
                opacity={isDimmed ? 0.25 : 1}
                rotation={-90}
                originX={100}
                originY={100}
                onPress={
                  slice.isRest ? undefined : () => handleSelect(slice.key)
                }
              />
            );
          })}
        </Svg>

        <View pointerEvents="none" className="absolute inset-0 items-center justify-center gap-[2px] px-[18px]">
          <Text className="text-[12px] text-ink-3" numberOfLines={1}>
            {centerLabel}
          </Text>
          <MoneyText
            cents={centerValue}
            short
            prefix="¥"
            className="text-[20px] leading-[22px] text-ink"
            maskColor={colors.ink}
            maskDotSize={5}
            maskMinHeight={22}
          />
          <Text className="text-[11px] text-ink-3" numberOfLines={1}>
            {centerSub}
          </Text>
        </View>
      </View>

      <View className="flex-1 gap-s2">
        {slices.map(slice => {
          const pct = total > 0 ? ((slice.value / total) * 100).toFixed(1) : '0.0';
          const isSelected = selectedKey === slice.key;
          return (
            <AppPressable
              key={slice.key}
              disabled={slice.isRest}
              onPress={() => handleSelect(slice.key)}
              accessibilityState={{ selected: isSelected, disabled: slice.isRest }}
              className={cn(
                'flex-row items-center gap-s2 py-[2px] px-s1 rounded-[6px]',
                isSelected && 'bg-peach-bg',
              )}
              pressedClassName="opacity-80">
              <View
                className="w-s2 h-s2 rounded-[2px]"
                style={{ backgroundColor: slice.color }}
              />
              <Text className="flex-1 text-[12px] text-ink-2" numberOfLines={1}>
                {slice.name}
              </Text>
              <NumText className="text-[12px] text-ink">{pct}%</NumText>
            </AppPressable>
          );
        })}
      </View>
    </View>
  );
}
