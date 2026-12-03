import React from 'react';
import { Text, type TextProps } from 'react-native';
import { cn } from '../../utils/cn';

export interface NumTextProps extends TextProps {
  className?: string;
}

/**
 * 数字专用文本：Barlow Semi Condensed + 强制 tabular-nums 等宽对齐
 */
export function NumText({ className, style, ...rest }: NumTextProps) {
  return (
    <Text
      className={cn('font-num text-ink', className)}
      style={[{ fontVariant: ['tabular-nums'] }, style]}
      {...rest}
    />
  );
}
