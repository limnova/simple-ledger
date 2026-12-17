import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../../theme/tokens';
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

const TRACK_CIRCLE = (
  <Circle
    cx={100}
    cy={100}
    r={RADIUS}
    fill="none"
    stroke={colors.track}
    strokeWidth={26}
  />
);

/**
 * 分类占比环图 + 图例（SPEC §4：≤6 片，Top5 + 其他，12 点顺时针，双向高亮）
 */
function DonutChartInner({
  slices,
  total,
  count,
  totalLabel,
  selectedKey,
  onSelectKey,
}: DonutChartProps) {
  const sliceArcs = useMemo(() => {
    const gap = slices.length > 1 ? 2.5 : 0;
    let acc = 0;
    return slices.map(slice => {
      const fraction = total > 0 ? slice.value / total : 0;
      const len = Math.max(fraction * CIRCUMFERENCE - gap, 0.5);
      const dashOffset = -acc;
      acc += fraction * CIRCUMFERENCE;
      return {
        slice,
        dashArray: [len, Math.max(CIRCUMFERENCE - len, 0)] as [number, number],
        dashOffset,
        pct: total > 0 ? ((slice.value / total) * 100).toFixed(1) : '0.0',
      };
    });
  }, [slices, total]);

  const activeSlice = selectedKey
    ? slices.find(s => s.key === selectedKey) ?? null
    : null;
  const centerLabel = activeSlice ? activeSlice.name : totalLabel;
  const centerValue = activeSlice ? activeSlice.value : total;
  const centerSub = activeSlice
    ? `${total > 0 ? ((activeSlice.value / total) * 100).toFixed(1) : '0.0'}% · 再点取消`
    : `${count} 笔`;

  return (
    <View style={styles.row}>
      <View style={styles.donutWrap}>
        <Svg width={148} height={148} viewBox="0 0 200 200">
          {TRACK_CIRCLE}
          {sliceArcs.map(({ slice, dashArray, dashOffset }) => {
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
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                opacity={isDimmed ? 0.25 : 1}
                rotation={-90}
                originX={100}
                originY={100}
                onPress={
                  slice.isRest
                    ? undefined
                    : () => onSelectKey(isSelected ? null : slice.key)
                }
              />
            );
          })}
        </Svg>

        <View pointerEvents="none" style={styles.center}>
          <Text style={styles.centerLabel} numberOfLines={1}>
            {centerLabel}
          </Text>
          <MoneyText
            cents={centerValue}
            short
            prefix="¥"
            style={styles.centerValue}
            maskColor={colors.ink}
            maskDotSize={5}
            maskMinHeight={22}
          />
          <Text style={styles.centerSub} numberOfLines={1}>
            {centerSub}
          </Text>
        </View>
      </View>

      <View style={styles.legend}>
        {sliceArcs.map(({ slice, pct }) => {
          const isSelected = selectedKey === slice.key;
          return (
            <AppPressable
              key={slice.key}
              accessibilityRole="button"
              disabled={slice.isRest}
              onPress={() => onSelectKey(isSelected ? null : slice.key)}
              style={[
                styles.legendItem,
                isSelected ? styles.legendItemSelected : null,
              ]}
              pressedStyle={styles.legendPressed}>
              <View style={[styles.swatch, { backgroundColor: slice.color }]} />
              <Text style={styles.legendName} numberOfLines={1}>
                {slice.name}
              </Text>
              <NumText style={styles.legendPct}>{pct}%</NumText>
            </AppPressable>
          );
        })}
      </View>
    </View>
  );
}

export const DonutChart = React.memo(DonutChartInner);
DonutChart.displayName = 'DonutChart';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 12,
  },
  donutWrap: {
    width: 148,
    height: 148,
    position: 'relative',
  },
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 18,
  },
  centerLabel: {
    fontSize: 12,
    color: colors.ink3,
  },
  centerValue: {
    fontSize: 20,
    lineHeight: 22,
    color: colors.ink,
  },
  centerSub: {
    fontSize: 12,
    color: colors.ink3,
  },
  legend: {
    flex: 1,
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderRadius: 6,
  },
  legendItemSelected: {
    backgroundColor: colors.peachBg,
  },
  legendPressed: {
    opacity: 0.75,
  },
  swatch: {
    width: 8,
    height: 8,
    borderRadius: 2,
  },
  legendName: {
    flex: 1,
    fontSize: 12,
    color: colors.ink2,
  },
  legendPct: {
    fontSize: 12,
    color: colors.ink,
  },
});
