import React, { useMemo } from 'react';
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useReducedMotion, ZoomIn } from 'react-native-reanimated';
import { colors, motion, radius } from '../../theme/tokens';

export type MaskVariant = 'default' | 'lg' | 'hero' | 'pill' | 'light';

const MASK_DOT_INDICES = [0, 1, 2, 3] as const;
const hexAlphaCache = new Map<string, string>();

interface MaskDotProps {
  index: number;
  size: number;
  color: string;
  targetOpacity: number;
  reducedMotion: boolean;
}

function MaskDot({
  index,
  size,
  color,
  targetOpacity,
  reducedMotion,
}: MaskDotProps) {
  const dotStyle = useMemo(
    () => ({
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: color,
      opacity: targetOpacity,
    }),
    [color, size, targetOpacity],
  );

  return (
    <Animated.View
      entering={
        reducedMotion
          ? undefined
          : ZoomIn.duration(motion.dur1).delay(index * 18)
      }
      style={dotStyle}
    />
  );
}

function hexWithAlpha(hex: string, alpha: number): string {
  const cacheKey = `${hex}:${alpha}`;
  const cached = hexAlphaCache.get(cacheKey);
  if (cached) {
    return cached;
  }
  const clean = hex.replace('#', '');
  if (clean.length !== 6) {
    return 'rgba(43, 42, 51, 0.09)';
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const result = `rgba(${r}, ${g}, ${b}, ${alpha})`;
  hexAlphaCache.set(cacheKey, result);
  return result;
}

export interface AmountMaskProps {
  variant?: MaskVariant;
  color?: string;
  dotSize?: number;
  minHeight?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * 隐私打码四枚光学圆点（SPEC §5：零换行、零高度抖动、150ms 依次浮现）
 */
export function AmountMask({
  variant = 'default',
  color = colors.ink,
  dotSize,
  minHeight,
  style,
}: AmountMaskProps) {
  const reducedMotion = useReducedMotion();
  const isLg = variant === 'lg' || variant === 'hero';
  const isPill = variant === 'pill';

  const resolvedDotSize = dotSize ?? (isLg ? 10 : 4.5);
  const gap = isLg ? 9 : isPill ? 5 : 4;
  const targetOpacity =
    variant === 'hero'
      ? 0.94
      : variant === 'light'
        ? 0.92
        : variant === 'lg'
          ? 0.85
          : isPill
            ? 0.72
            : 0.76;

  const containerDynamicStyle = useMemo<ViewStyle>(
    () =>
      isPill
        ? {
            gap,
            minHeight,
            backgroundColor: hexWithAlpha(color, 0.09),
          }
        : {
            gap,
            minHeight,
          },
    [color, gap, isPill, minHeight],
  );

  return (
    <View
      accessible
      accessibilityLabel="金额已隐藏"
      style={[
        styles.maskRow,
        isPill ? styles.maskPill : null,
        containerDynamicStyle,
        style,
      ]}>
      {MASK_DOT_INDICES.map(idx => (
        <MaskDot
          key={idx}
          index={idx}
          size={resolvedDotSize}
          color={color}
          targetOpacity={targetOpacity}
          reducedMotion={reducedMotion}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  maskRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  maskPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
});
