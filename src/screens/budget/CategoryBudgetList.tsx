import React from 'react';
import { Text, View } from 'react-native';
import { CatIcon } from '../../components/icons/CatIcon';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { MoneyText } from '../../components/ui/MoneyText';
import { colors } from '../../theme/tokens';
import type { CategoryMeta } from '../../types/ledger';
import { cn } from '../../utils/cn';

interface CategoryBudgetListProps {
  total: number;
  allocTotal: number;
  sortedCats: CategoryMeta[];
  catBudgets: Record<string, number>;
  catSpent: Map<string, number>;
  onPressCategory: (catKey: string) => void;
}

function CategoryBudgetListImpl({
  total,
  allocTotal,
  sortedCats,
  catBudgets,
  catSpent,
  onPressCategory,
}: CategoryBudgetListProps) {
  return (
    <Card className="mx-s4 mt-s3">
      <View className="flex-row items-center justify-between flex-wrap gap-s2">
        <Text className="text-title font-semibold text-ink">分类预算</Text>
        {total > 0 ? (
          <View className="flex-row items-center flex-wrap">
            <Text className="text-[12px] text-ink-3">已分配 </Text>
            <MoneyText
              cents={allocTotal}
              short
              prefix="¥"
              className="text-[12px] text-ink-3"
              maskColor={colors.ink3}
              maskDotSize={3.5}
            />
            <Text className="text-[12px] text-ink-3"> / 总 </Text>
            <MoneyText
              cents={total}
              short
              prefix="¥"
              className="text-[12px] text-ink-3"
              maskColor={colors.ink3}
              maskDotSize={3.5}
            />
            <Text className="text-[12px] text-ink-3"> · 点击设置</Text>
          </View>
        ) : (
          <Text className="text-[12px] text-ink-3">点击设置</Text>
        )}
      </View>

      <View className="mt-s1">
        {sortedCats.map((c, idx) => {
          const b = catBudgets[c.key] ?? 0;
          const sp = catSpent.get(c.key) ?? 0;
          const over = b > 0 && sp > b;
          const p = b > 0 ? Math.min(sp / b, 1) : 0;
          const barColor = over ? colors.danger : p >= 0.75 ? colors.warn : c.color;

          return (
            <AppPressable
              key={c.key}
              onPress={() => onPressCategory(c.key)}
              className={cn(
                'flex-row items-center gap-s3 py-s3 border-b border-line',
                idx === sortedCats.length - 1 && 'border-b-0',
              )}
              pressedClassName="bg-fill-soft">
              <CatIcon name={c.icon} color={c.color} fill={c.fill} size={32} />
              <View className="flex-1 min-w-0">
                <View className="flex-row items-baseline justify-between gap-s2">
                  <Text className="text-[14px] font-medium text-ink">{c.name}</Text>
                  {b > 0 ? (
                    <View className="flex-row items-center">
                      <MoneyText
                        cents={sp}
                        short
                        prefix="¥"
                        className={cn(
                          'text-[12px] text-ink-2',
                          over && 'text-danger',
                        )}
                        maskColor={over ? colors.danger : colors.ink2}
                        maskDotSize={3.5}
                      />
                      <Text
                        className={cn(
                          'text-[12px] text-ink-2 font-num-regular',
                          over && 'text-danger',
                        )}>
                        {' '}
                        /{' '}
                      </Text>
                      <MoneyText
                        cents={b}
                        short
                        className={cn(
                          'text-[12px] text-ink-2 font-num-regular',
                          over && 'text-danger',
                        )}
                        maskColor={over ? colors.danger : colors.ink2}
                        maskDotSize={3.5}
                      />
                      {over ? (
                        <Text className="text-[12px] font-semibold text-danger"> · 超支</Text>
                      ) : null}
                    </View>
                  ) : (
                    <View className="flex-row items-center">
                      {sp > 0 ? (
                        <>
                          <Text className="text-[12px] text-ink-3">已花 </Text>
                          <MoneyText
                            cents={sp}
                            short
                            prefix="¥"
                            className="text-[12px] text-ink-3"
                            maskColor={colors.ink3}
                            maskDotSize={3.5}
                          />
                          <Text className="text-[12px] text-ink-3"> · </Text>
                        </>
                      ) : null}
                      <Text className="text-[12px] text-ink-3">未设置</Text>
                    </View>
                  )}
                </View>

                <View className="h-s1 rounded-pill bg-track mt-[6px] overflow-hidden">
                  <View
                    className="h-full rounded-pill"
                    style={{ width: `${p * 100}%`, backgroundColor: barColor }}
                  />
                </View>
              </View>
              <UiIcon name="chevron-right" size={16} color={colors.ink3} />
            </AppPressable>
          );
        })}
      </View>
    </Card>
  );
}

export const CategoryBudgetList = React.memo(CategoryBudgetListImpl);
