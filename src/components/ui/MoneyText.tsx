import React, { useEffect, useRef, useState } from 'react';
import { View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion, ZoomIn } from 'react-native-reanimated';
import { useLedgerStore } from '../../store/useLedgerStore';
import { colors, motion } from '../../theme/tokens';
import { fmtMoney, fmtShort } from '../../utils/format';
import { NumText } from './NumText';

export type MaskVariant = 'default' | 'lg' | 'hero' | 'pill' | 'light';

interface MaskDotProps {
  index: number;
  size: number;
  color: string;
  targetOpacity: number;
}

function MaskDot({ index, size, color, targetOpacity }: MaskDotProps) {
  const reducedMotion = useReducedMotion();

  return (
    <Animated.View
      entering={
        reducedMotion
          ? undefined
          : ZoomIn.duration(motion.dur1).delay(index * 18)
      }
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity: targetOpacity,
      }}
    />
  );
}

function hexWithAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) {
    return 'rgba(43, 42, 51, 0.09)';
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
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
  const isLg = variant === 'lg' || variant === 'hero';
  const isPill = variant === 'pill';

  const resolvedDotSize = dotSize ?? (isLg ? 10 : isPill ? 4.5 : 4.5);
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

  return (
    <View
      accessible
      accessibilityLabel="金额已隐藏"
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap,
          minHeight,
        },
        isPill && {
          paddingHorizontal: 10,
          paddingVertical: 5,
          borderRadius: 999,
          backgroundColor: hexWithAlpha(color, 0.09),
        },
        style,
      ]}>
      {[0, 1, 2, 3].map(idx => (
        <MaskDot
          key={idx}
          index={idx}
          size={resolvedDotSize}
          color={color}
          targetOpacity={targetOpacity}
        />
      ))}
    </View>
  );
}

export interface MoneyTextProps {
  /** 金额（单位：分） */
  cents: number;
  /** 是否使用紧凑格式 fmtShort */
  short?: boolean;
  /** 前缀（如 "¥"、"-¥"、"+"），隐藏时自动隐藏 */
  prefix?: string;
  /** 取绝对值展示（常与自定义正负 prefix 配合） */
  abs?: boolean;
  /** 是否启用 550ms ease-out 数值滚动动画（用于英雄卡结余与小票主金额） */
  animated?: boolean;
  className?: string;
  style?: StyleProp<TextStyle>;
  maskVariant?: MaskVariant;
  maskColor?: string;
  maskDotSize?: number;
  maskMinHeight?: number;
  maskStyle?: StyleProp<ViewStyle>;
  numberOfLines?: number;
}

const ROLL_DURATION_MS = 550;

export function MoneyText({
  cents,
  short = false,
  prefix = '',
  abs = false,
  animated = false,
  className,
  style,
  maskVariant = 'default',
  maskColor = colors.ink,
  maskDotSize,
  maskMinHeight,
  maskStyle,
  numberOfLines = 1,
}: MoneyTextProps) {
  const privacy = useLedgerStore(s => s.privacy);
  const reducedMotion = useReducedMotion();

  const targetVal = abs ? Math.abs(cents) : cents;
  const [displayVal, setDisplayVal] = useState(targetVal);
  const prevValRef = useRef(targetVal);

  useEffect(() => {
    const from = prevValRef.current;
    prevValRef.current = targetVal;

    if (!animated || privacy || reducedMotion || from === targetVal) {
      setDisplayVal(targetVal);
      return;
    }

    let frameId: number | null = null;
    const startTime = Date.now();

    const step = () => {
      const elapsed = Date.now() - startTime;
      const p = Math.min(elapsed / ROLL_DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayVal(Math.round(from + (targetVal - from) * eased));
      if (p < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [animated, privacy, reducedMotion, targetVal]);

  if (privacy) {
    return (
      <AmountMask
        variant={maskVariant}
        color={maskColor}
        dotSize={maskDotSize}
        minHeight={maskMinHeight}
        style={maskStyle}
      />
    );
  }

  const formatted = short ? fmtShort(displayVal) : fmtMoney(displayVal);

  return (
    <NumText
      className={className}
      style={style}
      numberOfLines={numberOfLines}
      adjustsFontSizeToFit={numberOfLines === 1}
      minimumFontScale={0.6}>
      {prefix}
      {formatted}
    </NumText>
  );
}
