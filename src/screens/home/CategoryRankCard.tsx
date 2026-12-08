import React from 'react';
import { Text, View } from 'react-native';
import { CatIcon } from '../../components/icons/CatIcon';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { cn } from '../../utils/cn';
import type { CategoryRankItem } from './useHomeStats';

interface CategoryRankCardProps {
  type: RecordType;
  title: string;
  count: number;
  totalCents: number;
  items: CategoryRankItem[];
  emptyMinHeight: number;
  emptyTitle: string;
  emptySubtitle: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  onPressItem: (catKey: string) => void;
  moreLabel?: string;
  onPressMore?: () => void;
}

export function CategoryRankCard({
  type,
  title,
  count,
  totalCents,
  items,
  emptyMinHeight,
  emptyTitle,
  emptySubtitle,
  emptyActionLabel,
  onEmptyAction,
  onPressItem,
  moreLabel,
  onPressMore,
}: CategoryRankCardProps) {
  const isIncome = type === 'income';
  const totalColor = isIncome ? colors.income : colors.expense;
  const rowAmtMaskColor = isIncome ? colors.income : colors.ink;

  return (
    <Card className="mx-s4 mt-s3">
      <View className="flex-row items-center justify-between flex-wrap gap-s2">
        <Text className="text-title font-semibold text-ink">{title}</Text>
        <View className="flex-row items-center">
          <NumText className="text-[14px] text-ink-2">{count}</NumText>
          <Text className="text-[12px] text-ink-3"> 笔 · 共 </Text>
          <MoneyText
            cents={totalCents}
            className={cn('text-[14px]', isIncome ? 'text-income' : 'text-expense')}
            maskColor={totalColor}
            maskDotSize={4}
          />
        </View>
      </View>

      {items.length === 0 ? (
        <EmptyState
          variant="category"
          artSize={80}
          minHeight={emptyMinHeight}
          title={emptyTitle}
          subtitle={emptySubtitle}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      ) : (
        <View className="mt-s1">
          {items.map((item, idx) => (
            <AppPressable
              key={item.cat.key}
              onPress={() => onPressItem(item.cat.key)}
              className={cn(
                'flex-row items-center gap-s3 py-s3 border-b border-line',
                idx === items.length - 1 && 'border-b-0',
              )}
              pressedClassName="bg-fill-soft">
              <NumText className="w-s4 text-[14px] text-ink-3 text-center">
                {idx + 1}
              </NumText>
              <CatIcon
                name={item.cat.icon}
                color={item.cat.color}
                fill={item.cat.fill}
                size={32}
              />
              <View className="flex-1 min-w-0">
                <View className="flex-row items-baseline gap-s2 mb-s1">
                  <Text className="text-[14px] font-medium text-ink">{item.cat.name}</Text>
                  <NumText className="text-[11px] text-ink-3 font-num-regular">
                    {item.count} 笔
                  </NumText>
                </View>
                <View className="h-s1 rounded-pill bg-track overflow-hidden">
                  <View
                    className="h-full rounded-pill"
                    style={{ width: `${item.pct}%`, backgroundColor: item.cat.color }}
                  />
                </View>
              </View>
              <MoneyText
                cents={item.val}
                className={cn('text-[18px]', isIncome ? 'text-income' : 'text-ink')}
                maskVariant="pill"
                maskColor={rowAmtMaskColor}
              />
            </AppPressable>
          ))}
        </View>
      )}

      {moreLabel && onPressMore ? (
        <AppPressable
          onPress={onPressMore}
          className="mt-s2 -mx-s4 -mb-s4 pt-[10px] pb-s3 px-s4 border-t border-line flex-row items-center justify-center gap-s1 rounded-b-card"
          pressedClassName="bg-fill-soft">
          <Text className="text-[12px] font-medium text-ink-2">{moreLabel}</Text>
          <UiIcon name="chevron-right" size={16} color={colors.ink3} />
        </AppPressable>
      ) : null}
    </Card>
  );
}
