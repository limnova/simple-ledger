import React from 'react';
import { Text, View } from 'react-native';
import { BudgetRing } from '../../components/charts/BudgetRing';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { AmountMask, MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors } from '../../theme/tokens';
import type { BudgetStats } from './useBudgetStats';

interface BudgetOverviewCardProps {
  stats: BudgetStats;
  privacy: boolean;
  onEditTotal: () => void;
}

function BudgetOverviewCardImpl({
  stats,
  privacy,
  onEditTotal,
}: BudgetOverviewCardProps) {
  const {
    total,
    spent,
    remain,
    pct,
    timePct,
    daysLeft,
    spendBarColor,
    verdictText,
    verdictColor,
  } = stats;

  return (
    <Card className="mx-s4 mt-s3">
      <BudgetRing total={total} spent={spent} />

      <View className="mt-s2">
        <View className="flex-row items-center justify-between py-s2 border-b border-dashed border-line">
          <Text className="text-[14px] text-ink-2">总预算</Text>
          {total > 0 ? (
            <MoneyText
              cents={total}
              prefix="¥"
              className="text-[14px] text-ink"
              maskColor={colors.ink}
              maskDotSize={4}
            />
          ) : (
            <Text className="text-[14px] font-semibold text-ink">未设置</Text>
          )}
        </View>

        <View className="flex-row items-center justify-between py-s2 border-b border-dashed border-line">
          <Text className="text-[14px] text-ink-2">已支出</Text>
          <MoneyText
            cents={spent}
            prefix="¥"
            className="text-[14px] text-ink"
            maskColor={colors.ink}
            maskDotSize={4}
          />
        </View>

        <View className="flex-row items-center justify-between py-s2">
          <Text className="text-[14px] text-ink-2">日均可用</Text>
          {total <= 0 ? (
            <Text className="text-[14px] font-semibold text-ink">—</Text>
          ) : remain > 0 ? (
            <MoneyText
              cents={Math.floor(remain / daysLeft)}
              prefix="¥"
              className="text-[14px] text-ink"
              maskColor={colors.ink}
              maskDotSize={4}
            />
          ) : privacy ? (
            <AmountMask color={colors.ink} dotSize={4} />
          ) : (
            <NumText className="text-[14px] text-ink">¥0.00</NumText>
          )}
        </View>
      </View>

      {/* 节奏对比 */}
      <View className="mt-s3 pt-s3 border-t border-line gap-s2">
        <View className="flex-row items-center gap-s2">
          <Text className="w-[60px] text-[12px] text-ink-2">时间进度</Text>
          <View className="flex-1 h-s2 rounded-pill bg-track overflow-hidden">
            <View
              className="h-full rounded-pill"
              style={{
                width: `${Math.min(timePct * 100, 100)}%`,
                backgroundColor: colors.line3,
              }}
            />
          </View>
          <NumText className="w-10 text-right text-[12px] text-ink-2">
            {Math.round(timePct * 100)}%
          </NumText>
        </View>

        <View className="flex-row items-center gap-s2">
          <Text className="w-[60px] text-[12px] text-ink-2">支出进度</Text>
          <View className="flex-1 h-s2 rounded-pill bg-track overflow-hidden">
            <View
              className="h-full rounded-pill"
              style={{
                width: `${Math.min(pct * 100, 100)}%`,
                backgroundColor: spendBarColor,
              }}
            />
          </View>
          <NumText className="w-10 text-right text-[12px] text-ink-2">
            {Math.round(pct * 100)}%
          </NumText>
        </View>

        <Text className="text-center text-[12px] mt-s1" style={{ color: verdictColor }}>
          {verdictText}
        </Text>
      </View>

      {total > 0 && pct >= 1 ? (
        <View className="flex-row items-center gap-s2 bg-danger-bg rounded-ctrl py-s2 px-s3 mt-s3">
          <UiIcon name="alert" size={16} color={colors.danger} />
          <Text className="flex-1 text-[12px] font-medium text-danger">
            本月支出已超出总预算，注意控制节奏
          </Text>
        </View>
      ) : null}

      <AppPressable
        onPress={onEditTotal}
        className="mt-s4 h-btn rounded-ctrl bg-fill items-center justify-center"
        pressedClassName="bg-line-2">
        <Text className="text-[14px] font-medium text-ink">调整总预算</Text>
      </AppPressable>
    </Card>
  );
}

export const BudgetOverviewCard = React.memo(BudgetOverviewCardImpl);
