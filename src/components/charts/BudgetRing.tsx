import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useLedgerStore } from '../../store/useLedgerStore';
import { budgetState, colors } from '../../theme/tokens';
import { MoneyText } from '../ui/MoneyText';

export interface BudgetRingProps {
  total: number;
  spent: number;
}

const R = 66;
const C = 2 * Math.PI * R;
const DASH_ARRAY = [C, C];

const TRACK_CIRCLE = (
  <Circle
    cx={80}
    cy={80}
    r={R}
    fill="none"
    stroke={colors.track}
    strokeWidth={15}
  />
);

/**
 * 预算阈值进度环（<75% 绿 / >=75% 琥珀 / >=100% 红，中心剩余可用）
 */
function BudgetRingInner({ total, spent }: BudgetRingProps) {
  const privacy = useLedgerStore(s => s.privacy);
  const remain = total - spent;
  const pct = total > 0 ? spent / total : 0;
  const shown = Math.min(pct, 1);
  const strokeColor = budgetState(pct);
  const isOver = !privacy && remain < 0;

  return (
    <View style={styles.wrap}>
      <Svg width={150} height={150} viewBox="0 0 160 160">
        {TRACK_CIRCLE}
        <Circle
          cx={80}
          cy={80}
          r={R}
          fill="none"
          stroke={strokeColor}
          strokeWidth={15}
          strokeLinecap="round"
          strokeDasharray={DASH_ARRAY}
          strokeDashoffset={C * (1 - shown)}
          rotation={-90}
          originX={80}
          originY={80}
        />
      </Svg>

      <View style={styles.center}>
        <Text style={styles.label}>{isOver ? '超出预算' : '剩余可用'}</Text>
        <MoneyText
          cents={Math.abs(remain)}
          short
          prefix="¥"
          style={[styles.value, isOver ? styles.over : null]}
          maskColor={colors.ink}
          maskDotSize={5.5}
          maskMinHeight={26}
        />
      </View>
    </View>
  );
}

export const BudgetRing = React.memo(BudgetRingInner);
BudgetRing.displayName = 'BudgetRing';

const styles = StyleSheet.create({
  wrap: {
    width: 150,
    height: 150,
    alignSelf: 'center',
    marginTop: 4,
    marginBottom: 8,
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
    gap: 4,
    paddingHorizontal: 14,
  },
  label: {
    fontSize: 12,
    color: colors.ink3,
  },
  value: {
    fontSize: 24,
    lineHeight: 26,
    color: colors.ink,
  },
  over: {
    color: colors.danger,
  },
});
