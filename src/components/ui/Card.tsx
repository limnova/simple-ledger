import React from 'react';
import { View, type ViewProps } from 'react-native';
import { shadows } from '../../theme/tokens';
import { cn } from '../../utils/cn';

export interface CardProps extends ViewProps {
  className?: string;
}

export function Card({ className, style, ...rest }: CardProps) {
  return (
    <View
      className={cn('rounded-card bg-card p-s4', className)}
      style={style ? [shadows.card, style] : shadows.card}
      {...rest}
    />
  );
}
