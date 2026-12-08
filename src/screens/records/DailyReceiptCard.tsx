import React, { useMemo, useState } from 'react';
import { Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { CircleButton } from '../../components/ui/CircleButton';
import { MoneyText } from '../../components/ui/MoneyText';
import { colors } from '../../theme/tokens';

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

const RECEIPT_SHADOW = {
  shadowColor: '#2b2a33',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.08,
  shadowRadius: 20,
  elevation: 4,
} as const;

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
    <View className="w-full h-s2 overflow-hidden" onLayout={handleLayout}>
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
    <View className="mx-s4 mt-s1 mb-s5">
      <View className="bg-card rounded-t-card pt-s4 px-s4 pb-s3" style={RECEIPT_SHADOW}>
        <View className="flex-row items-center justify-between">
          <Text className="text-[12px] text-ink-2 tracking-[0.5px]">今日支出（元）</Text>
          <CircleButton
            icon={privacy ? 'eye-off' : 'eye'}
            variant="inkEye"
            accessibilityLabel={privacy ? '显示金额' : '隐藏金额'}
            onPress={onTogglePrivacy}
          />
        </View>

        <View className="mt-s1 mb-s3 min-h-[44px] justify-center">
          <MoneyText
            cents={todayOut}
            animated
            className="text-[40px] leading-[44px] text-ink tracking-[1px]"
            maskVariant="lg"
            maskColor={colors.ink}
            maskMinHeight={44}
          />
        </View>

        {/* 撕裂线 */}
        <View className="flex-row items-center -mx-s4">
          <View className="w-[9px] h-[18px] bg-bg rounded-r-[9px]" />
          <View className="flex-1 h-px mx-s1 border-t-2 border-dashed border-line-3" />
          <View className="w-[9px] h-[18px] bg-bg rounded-l-[9px]" />
        </View>

        <View className="flex-row">
          <View className="flex-1 pt-s3 gap-[2px]">
            <Text className="text-[12px] text-ink-3">{monthPrefix}支出（元）</Text>
            <MoneyText
              cents={monthOut}
              className="text-num-lg text-expense tracking-[0.5px]"
              maskColor={colors.expense}
              maskDotSize={5.5}
              maskMinHeight={28}
            />
          </View>
          <View className="flex-1 pt-s3 gap-[2px] border-l border-dashed border-line-2 pl-s4">
            <Text className="text-[12px] text-ink-3">{monthPrefix}收入（元）</Text>
            <MoneyText
              cents={monthIn}
              className="text-num-lg text-income tracking-[0.5px]"
              maskColor={colors.income}
              maskDotSize={5.5}
              maskMinHeight={28}
            />
          </View>
        </View>

        <View className="flex-row items-center justify-between mt-s3 pt-s2 border-t border-line">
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
          <Text className="text-[11px] tracking-[2px] text-ink-3 font-num-regular">
            JIANZHANG · DAILY LEDGER
          </Text>
        </View>
      </View>
      <ReceiptSawtooth />
    </View>
  );
}
