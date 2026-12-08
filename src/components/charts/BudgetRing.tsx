import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { budgetState } from '../../domain/ledger';
import { useLedgerStore } from '../../store/useLedgerStore';
import { colors } from '../../theme/tokens';
import { cn } from '../../utils/cn';
import { MoneyText } from '../ui/MoneyText';

export interface BudgetRingProps {
  total: number;
  spent: number;
}

const R = 66;
const C = 2 * Math.PI * R;

/**
 * 预算阈值进度环（<75% 绿 / >=75% 琥珀 / >=100% 红，中心剩余可用）
 */
export function BudgetRing({ total, spent }: BudgetRingProps) {
  const privacy = useLedgerStore(s => s.privacy);
  const remain = total - spent;
  const pct = total > 0 ? spent / total : 0;
  const shown = Math.min(pct, 1);
  const strokeColor = budgetState(pct);
  const isOver = !privacy && remain < 0;

  return (
    <View className="w-[150px] h-[150px] self-center mt-s1 mb-s2 relative">
      <Svg width={150} height={150} viewBox="0 0 160 160">
        <Circle
          cx={80}
          cy={80}
          r={R}
          fill="none"
          stroke={colors.track}
          strokeWidth={15}
        />
        <Circle
          cx={80}
          cy={80}
          r={R}
          fill="none"
          stroke={strokeColor}
          strokeWidth={15}
          strokeLinecap="round"
          strokeDasharray={[C, C]}
          strokeDashoffset={C * (1 - shown)}
          rotation={-90}
          originX={80}
          originY={80}
        />
      </Svg>

      <View className="absolute inset-0 items-center justify-center gap-s1 px-[14px]">
        <Text className="text-[12px] text-ink-3">剩余可用</Text>
        <MoneyText
          cents={Math.abs(remain)}
          short
          prefix={remain < 0 ? '-¥' : '¥'}
          className={cn('text-[24px] leading-[26px]', isOver ? 'text-danger' : 'text-ink')}
          maskColor={colors.ink}
          maskDotSize={5.5}
          maskMinHeight={26}
        />
      </View>
    </View>
  );
}
