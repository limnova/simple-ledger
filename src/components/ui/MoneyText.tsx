import React, { useEffect, useRef, useState } from 'react';
import { type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useLedgerStore } from '../../store/useLedgerStore';
import { colors } from '../../theme/tokens';
import { fmtMoney, fmtShort } from '../../utils/format';
import {
  AmountMask,
  type AmountMaskProps,
  type MaskVariant,
} from './AmountMask';
import { NumText } from './NumText';

export { AmountMask, type AmountMaskProps, type MaskVariant };

const ROLL_DURATION_MS = 550;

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

type StaticMoneyTextProps = Omit<MoneyTextProps, 'animated'>;

function StaticMoneyText({
  cents,
  short = false,
  prefix = '',
  abs = false,
  className,
  style,
  maskVariant = 'default',
  maskColor = colors.ink,
  maskDotSize,
  maskMinHeight,
  maskStyle,
  numberOfLines = 1,
}: StaticMoneyTextProps) {
  const privacy = useLedgerStore(s => s.privacy);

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

  const targetVal = abs ? Math.abs(cents) : cents;
  const formatted = short ? fmtShort(targetVal) : fmtMoney(targetVal);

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

/**
 * 带 550ms ease-out 滚动动画的金额文本（显式变体，隔离动画 hook，不拖累列表行）
 */
function AnimatedMoneyTextInner({
  cents,
  short = false,
  prefix = '',
  abs = false,
  className,
  style,
  maskVariant = 'default',
  maskColor = colors.ink,
  maskDotSize,
  maskMinHeight,
  maskStyle,
  numberOfLines = 1,
}: StaticMoneyTextProps) {
  const privacy = useLedgerStore(s => s.privacy);
  const reducedMotion = useReducedMotion();

  const targetVal = abs ? Math.abs(cents) : cents;
  const [displayVal, setDisplayVal] = useState(targetVal);
  const prevValRef = useRef(targetVal);

  useEffect(() => {
    const from = prevValRef.current;
    prevValRef.current = targetVal;

    if (privacy || reducedMotion || from === targetVal) {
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
  }, [privacy, reducedMotion, targetVal]);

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

export const AnimatedMoneyText = React.memo(AnimatedMoneyTextInner);
AnimatedMoneyText.displayName = 'AnimatedMoneyText';

function MoneyTextInner({ animated = false, ...rest }: MoneyTextProps) {
  if (animated) {
    return <AnimatedMoneyText {...rest} />;
  }
  return <StaticMoneyText {...rest} />;
}

export const MoneyText = React.memo(MoneyTextInner);
MoneyText.displayName = 'MoneyText';
