import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { UiIcon } from '../../components/icons/UiIcon';
import { NumText } from '../../components/ui/NumText';
import { CircleButton } from '../../components/ui/CircleButton';
import { MoneyText } from '../../components/ui/MoneyText';
import { colors, radius, shadows } from '../../theme/tokens';

const BARCODE_BARS = [
  { x: 0, w: 2 },
  { x: 4, w: 1 },
  { x: 8, w: 3 },
  { x: 13, w: 2 },
  { x: 17, w: 1 },
  { x: 21, w: 3 },
  { x: 26, w: 2 },
  { x: 30, w: 1 },
  { x: 34, w: 3 },
  { x: 39, w: 2 },
  { x: 43, w: 1 },
  { x: 47, w: 3 },
  { x: 52, w: 2 },
  { x: 56, w: 1 },
  { x: 60, w: 3 },
];

function ReceiptSawtooth() {
  const [width, setWidth] = useState(340);

  const path = useMemo(() => {
    const tooth = 14;
    const h = 8;
    const count = Math.ceil(width / tooth) + 1;
    let d = `M 0 0 L ${width} 0 L ${width} ${h}`;
    for (let i = count; i >= 0; i--) {
      const x1 = i * tooth;
      const xm = x1 - tooth / 2;
      const x0 = x1 - tooth;
      d += ` L ${xm} 0 L ${x0} ${h}`;
    }
    d += ' Z';
    return d;
  }, [width]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const nextW = e.nativeEvent.layout.width;
    if (nextW > 0 && Math.abs(nextW - width) > 1) {
      setWidth(nextW);
    }
  };

  return (
    <View style={styles.sawtoothWrap} onLayout={handleLayout}>
      <Svg width={width} height={8} viewBox={`0 0 ${width} 8`}>
        <Path d={path} fill={colors.card} />
      </Svg>
    </View>
  );
}

interface DailyReceiptCardProps {
  todayOut: number;
  monthOut: number;
  monthIn: number;
  monthNumber: number;
  isCurMonth: boolean;
  privacy: boolean;
  onTogglePrivacy: () => void;
}

export function DailyReceiptCard({
  todayOut,
  monthOut,
  monthIn,
  monthNumber,
  isCurMonth,
  privacy,
  onTogglePrivacy,
}: DailyReceiptCardProps) {
  const monthPrefix = isCurMonth ? '本月' : `${monthNumber}月`;

  return (
    <View style={styles.receiptOuter}>
      <View style={styles.receipt}>
        <View style={styles.rcTop}>
          <View style={styles.rcHeading}>
            <UiIcon name="receipt" size={24} color={colors.expense} />
            <Text style={styles.rcLabel}>今日支出（元）</Text>
          </View>
          <CircleButton
            icon={privacy ? 'eye-off' : 'eye'}
            variant="inkEye"
            iconSize={20}
            accessibilityLabel={privacy ? '显示金额' : '隐藏金额'}
            onPress={onTogglePrivacy}
          />
        </View>

        <View style={styles.rcAmountWrap}>
          <MoneyText
            cents={todayOut}
            animated
            style={styles.rcAmount}
            maskVariant="lg"
            maskColor={colors.expense}
            maskMinHeight={44}
          />
        </View>

        {/* 撕裂线 */}
        <View style={styles.rcPerf}>
          <View style={styles.notchLeft} />
          <View style={styles.perfDash} />
          <View style={styles.notchRight} />
        </View>

        <View style={styles.rcRow}>
          <View style={styles.rcCell}>
            <NumText style={styles.rcCellLabel}>
              {monthPrefix}支出（元）
            </NumText>
            <MoneyText
              cents={monthOut}
              style={[styles.rcCellVal, styles.valExpense]}
              maskColor={colors.expense}
              maskDotSize={5.5}
              maskMinHeight={28}
            />
          </View>
          <View style={[styles.rcCell, styles.rcCellRight]}>
            <NumText style={styles.rcCellLabel}>
              {monthPrefix}收入（元）
            </NumText>
            <MoneyText
              cents={monthIn}
              style={[styles.rcCellVal, styles.valIncome]}
              maskColor={colors.income}
              maskDotSize={5.5}
              maskMinHeight={28}
            />
          </View>
        </View>

        <View style={styles.rcFoot}>
          <Svg width={64} height={16} viewBox="0 0 64 16">
            {BARCODE_BARS.map((b, idx) => (
              <Rect
                key={idx}
                x={b.x}
                y={0}
                width={b.w}
                height={16}
                fill={colors.ink}
                opacity={0.28}
              />
            ))}
          </Svg>
          <Text style={styles.rcFootText}>简账 · 每日小票</Text>
        </View>
      </View>
      <ReceiptSawtooth />
    </View>
  );
}

const styles = StyleSheet.create({
  receiptOuter: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 20,
  },
  receipt: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 12,
    ...shadows.card,
  },
  sawtoothWrap: {
    width: '100%',
    height: 8,
    overflow: 'hidden',
  },
  rcTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rcHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rcLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  rcAmountWrap: {
    marginTop: 4,
    marginBottom: 12,
    minHeight: 44,
    justifyContent: 'center',
  },
  rcAmount: {
    fontSize: 40,
    lineHeight: 44,
    color: colors.expense,
  },
  rcPerf: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: -16,
  },
  notchLeft: {
    width: 9,
    height: 18,
    backgroundColor: colors.bg,
    borderTopRightRadius: 9,
    borderBottomRightRadius: 9,
  },
  notchRight: {
    width: 9,
    height: 18,
    backgroundColor: colors.bg,
    borderTopLeftRadius: 9,
    borderBottomLeftRadius: 9,
  },
  perfDash: {
    flex: 1,
    height: 1,
    marginHorizontal: 4,
    borderTopWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.line3,
  },
  rcRow: {
    flexDirection: 'row',
  },
  rcCell: {
    flex: 1,
    paddingTop: 12,
    gap: 4,
  },
  rcCellRight: {
    borderLeftWidth: 1,
    borderStyle: 'dashed',
    borderLeftColor: colors.line2,
    paddingLeft: 16,
  },
  rcCellLabel: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink2,
  },
  rcCellVal: {
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: 0.5,
  },
  valExpense: {
    color: colors.expense,
  },
  valIncome: {
    color: colors.income,
  },
  rcFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  rcFootText: {
    fontSize: 12,
    color: colors.ink3,
  },
});
