import React from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { colors } from '../../theme/tokens';
import { MoneyText } from '../ui/MoneyText';

export interface ChartTooltipProps {
  left: number;
  top: number;
  dotColor: string;
  label: string;
  cents: number;
  arrowOffset?: number;
  onLayout?: (e: LayoutChangeEvent) => void;
}

/**
 * 图表悬浮气泡（LineChart / YearBarChart 共用，使用 GPU transform 定位避免触发布局重排）
 */
function ChartTooltipInner({
  left,
  top,
  dotColor,
  label,
  cents,
  arrowOffset,
  onLayout,
}: ChartTooltipProps) {
  return (
    <View
      pointerEvents="none"
      onLayout={onLayout}
      style={[
        styles.tooltip,
        { transform: [{ translateX: left }, { translateY: top }] },
      ]}>
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text style={styles.label}>{label}</Text>
      <MoneyText
        cents={cents}
        style={styles.value}
        maskVariant="light"
        maskColor={colors.card}
        maskDotSize={4}
      />
      {arrowOffset !== undefined ? (
        <View
          style={[
            styles.arrow,
            { transform: [{ translateX: arrowOffset - 4 }] },
          ]}
        />
      ) : null}
    </View>
  );
}

export const ChartTooltip = React.memo(ChartTooltipInner);
ChartTooltip.displayName = 'ChartTooltip';

const styles = StyleSheet.create({
  tooltip: {
    position: 'absolute',
    left: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.ink,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  label: {
    color: colors.card,
    fontSize: 12,
    lineHeight: 16,
  },
  value: {
    color: colors.card,
    fontSize: 12,
    lineHeight: 16,
  },
  arrow: {
    position: 'absolute',
    left: 0,
    bottom: -4,
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 4,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.ink,
  },
});
