import React from 'react';
import { Keyboard, Text, TextInput, View } from 'react-native';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { CircleButton } from '../../components/ui/CircleButton';
import { MoneyText } from '../../components/ui/MoneyText';
import type { SearchScope, SortMode, TypeFilter } from '../../store/useUiStore';
import { colors, shadows } from '../../theme/tokens';
import { cn } from '../../utils/cn';
import { monthLabel, type YearMonth } from '../../utils/ledger';

const TYPE_CHIPS: Array<{ key: TypeFilter; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'expense', label: '支出' },
  { key: 'income', label: '收入' },
];

interface RecordsFilterBarProps {
  month: YearMonth;
  sort: SortMode;
  search: string;
  searchScope: SearchScope;
  typeFilter: TypeFilter;
  activeCatName: string | null;
  matchedCount: number;
  matchedOut: number;
  matchedIn: number;
  onShiftMonth: (delta: number) => void;
  onToggleSort: () => void;
  onChangeSearch: (value: string) => void;
  onChangeSearchScope: (scope: SearchScope) => void;
  onChangeTypeFilter: (type: TypeFilter) => void;
  onClearCatFilter: () => void;
}

export function RecordsFilterBar({
  month,
  sort,
  search,
  searchScope,
  typeFilter,
  activeCatName,
  matchedCount,
  matchedOut,
  matchedIn,
  onShiftMonth,
  onToggleSort,
  onChangeSearch,
  onChangeSearchScope,
  onChangeTypeFilter,
  onClearCatFilter,
}: RecordsFilterBarProps) {
  const isGlobal = searchScope === 'all';

  return (
    <View className="mx-s4">
      <View className="flex-row items-center gap-s2 mb-s3">
        {isGlobal ? (
          <AppPressable
            onPress={() => onChangeSearchScope('month')}
            className="h-chip px-[14px] rounded-pill bg-peach-bg items-center justify-center"
            style={shadows.card}
            pressedClassName="bg-fill-soft">
            <Text className="text-[13px] font-medium text-coral">全部时间 · 点击按月浏览</Text>
          </AppPressable>
        ) : (
          <>
            <CircleButton
              icon="chevron-left"
              variant="card"
              accessibilityLabel="上个月"
              onPress={() => onShiftMonth(-1)}
            />
            <Text className="text-title font-semibold text-ink min-w-[104px] text-center">
              {monthLabel(month)}
            </Text>
            <CircleButton
              icon="chevron-right"
              variant="card"
              accessibilityLabel="下个月"
              onPress={() => onShiftMonth(1)}
            />
          </>
        )}

        <AppPressable
          onPress={onToggleSort}
          hitSlop={{ top: 6, bottom: 6 }}
          className="ml-auto flex-row items-center gap-s1 bg-card rounded-pill h-chip px-s3"
          style={shadows.card}
          pressedClassName="bg-fill-soft">
          <UiIcon name="sort" size={16} color={colors.ink3} />
          <Text className="text-[14px] font-medium text-ink-2">
            {sort === 'time' ? '最新' : '金额'}
          </Text>
        </AppPressable>
      </View>

      <View className="flex-row items-center gap-s2 h-btn bg-card rounded-ctrl pl-s3 pr-s2" style={shadows.card}>
        <UiIcon name="search" size={16} color={colors.ink3} />
        <TextInput
          value={search}
          onChangeText={onChangeSearch}
          onSubmitEditing={Keyboard.dismiss}
          placeholder={isGlobal ? '跨月搜索全部备注或分类…' : '搜索本月备注或分类…'}
          placeholderTextColor={colors.ink3}
          returnKeyType="search"
          className="flex-1 text-[14px] text-ink py-0"
        />
        {search.length > 0 ? (
          <AppPressable
            hitSlop={8}
            onPress={() => onChangeSearch('')}
            accessibilityLabel="清空搜索"
            pressedClassName="opacity-60">
            <UiIcon name="x" size={16} color={colors.ink3} />
          </AppPressable>
        ) : null}
        <AppPressable
          onPress={() => onChangeSearchScope(isGlobal ? 'month' : 'all')}
          accessibilityLabel={isGlobal ? '切换为仅搜本月' : '切换为全部时间搜索'}
          accessibilityState={{ selected: isGlobal }}
          hitSlop={{ top: 8, bottom: 8 }}
          pressedClassName="opacity-70"
          className={cn(
            'h-[28px] px-[10px] rounded-pill bg-fill items-center justify-center',
            isGlobal && 'bg-peach-bg',
          )}>
          <Text
            className={cn(
              'text-[12px] font-medium text-ink-2',
              isGlobal && 'text-coral',
            )}>
            {isGlobal ? '全部时间' : '仅本月'}
          </Text>
        </AppPressable>
      </View>

      {isGlobal ? (
        <View className="flex-row items-center flex-wrap px-s1 pt-s2">
          <Text className="text-[12px] text-ink-3">共 {matchedCount} 笔</Text>
          {matchedOut > 0 ? (
            <View className="flex-row items-center">
              <Text className="text-[12px] text-ink-3"> · 支 </Text>
              <MoneyText
                cents={matchedOut}
                prefix="¥"
                className="text-[12px] text-expense"
                maskColor={colors.expense}
                maskDotSize={3.5}
              />
            </View>
          ) : null}
          {matchedIn > 0 ? (
            <View className="flex-row items-center">
              <Text className="text-[12px] text-ink-3"> · 收 </Text>
              <MoneyText
                cents={matchedIn}
                prefix="¥"
                className="text-[12px] text-income"
                maskColor={colors.income}
                maskDotSize={3.5}
              />
            </View>
          ) : null}
        </View>
      ) : null}

      <View className="flex-row flex-wrap gap-s2 my-s3">
        {TYPE_CHIPS.map(item => {
          const active = typeFilter === item.key;
          return (
            <AppPressable
              key={item.key}
              onPress={() => onChangeTypeFilter(item.key)}
              hitSlop={{ top: 6, bottom: 6 }}
              accessibilityState={{ selected: active }}
              className={cn(
                'h-chip px-s3 rounded-pill bg-card flex-row items-center justify-center',
                active && 'bg-coral',
              )}
              pressedClassName="opacity-85"
              style={shadows.card}>
              <Text
                className={cn(
                  'text-[14px] font-medium text-ink-2',
                  active && 'text-white',
                )}>
                {item.label}
              </Text>
            </AppPressable>
          );
        })}

        {activeCatName ? (
          <AppPressable
            onPress={onClearCatFilter}
            accessibilityLabel={`移除分类筛选：${activeCatName}`}
            hitSlop={{ top: 6, bottom: 6 }}
            className="h-chip px-s3 rounded-pill bg-card flex-row items-center justify-center gap-s1"
            pressedClassName="opacity-85"
            style={shadows.card}>
            <Text className="text-[14px] font-medium text-coral">{activeCatName}</Text>
            <UiIcon name="x" size={14} color={colors.coral} />
          </AppPressable>
        ) : null}
      </View>
    </View>
  );
}
