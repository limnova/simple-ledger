import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { CircleButton } from '../../components/ui/CircleButton';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import type { SearchScope, SortMode, TypeFilter } from '../../store/useUiStore';
import { colors, layout, radius, shadows } from '../../theme/tokens';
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
    <View style={styles.tools}>
      <View style={styles.monthRow}>
        {isGlobal ? (
          <AppPressable
            onPress={() => onChangeSearchScope('month')}
            style={[styles.globalPill, shadows.card]}
            pressedStyle={styles.pressedSoft}
          >
            <Text style={styles.globalPillText}>全部时间 · 按月浏览</Text>
          </AppPressable>
        ) : (
          <>
            <CircleButton
              icon="chevron-left"
              variant="card"
              accessibilityLabel="上个月"
              onPress={() => onShiftMonth(-1)}
            />
            <NumText
              style={styles.monthLabel}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {monthLabel(month)}
            </NumText>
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
          style={[styles.sortBtn, shadows.card]}
          pressedStyle={styles.pressedSoft}
        >
          <UiIcon name="sort" size={20} color={colors.ink2} />
          <Text style={styles.sortText}>
            {sort === 'time' ? '最新' : '金额'}
          </Text>
        </AppPressable>
      </View>

      <View style={[styles.searchBox, shadows.card]}>
        <UiIcon name="search" size={20} color={colors.ink2} />
        <TextInput
          value={search}
          onChangeText={onChangeSearch}
          placeholder={
            isGlobal ? '跨月搜索全部备注或分类…' : '搜索本月备注或分类…'
          }
          placeholderTextColor={colors.ink3}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {search.length > 0 ? (
          <Pressable
            hitSlop={8}
            onPress={() => onChangeSearch('')}
            accessibilityLabel="清空搜索"
          >
            <UiIcon name="x" size={16} color={colors.ink3} />
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => onChangeSearchScope(isGlobal ? 'month' : 'all')}
          accessibilityLabel={
            isGlobal ? '切换为仅搜本月' : '切换为跨月搜索全部'
          }
          style={[styles.scopeToggle, isGlobal && styles.scopeToggleActive]}
        >
          <Text
            style={[
              styles.scopeToggleText,
              isGlobal && styles.scopeToggleTextActive,
            ]}
          >
            {isGlobal ? '全部时间' : '仅本月'}
          </Text>
        </Pressable>
      </View>

      {isGlobal ? (
        <View style={styles.globalSummary}>
          <NumText style={styles.globalSummaryText}>
            共 {matchedCount} 笔
          </NumText>
          {matchedOut > 0 ? (
            <View style={styles.summaryPart}>
              <Text style={styles.globalSummaryText}> · 支 </Text>
              <MoneyText
                cents={matchedOut}
                prefix="¥"
                style={styles.summaryOutNum}
                maskColor={colors.expense}
                maskDotSize={3.5}
              />
            </View>
          ) : null}
          {matchedIn > 0 ? (
            <View style={styles.summaryPart}>
              <Text style={styles.globalSummaryText}> · 收 </Text>
              <MoneyText
                cents={matchedIn}
                prefix="¥"
                style={styles.summaryInNum}
                maskColor={colors.income}
                maskDotSize={3.5}
              />
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.chipRow}>
        {TYPE_CHIPS.map(item => {
          const active = typeFilter === item.key;
          const tint = item.key === 'all' ? colors.coral : colors[item.key];
          return (
            <Pressable
              key={item.key}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              hitSlop={layout.hitSlop}
              onPress={() => onChangeTypeFilter(item.key)}
              style={[
                styles.chip,
                shadows.card,
                active && { backgroundColor: tint },
              ]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}

        {activeCatName ? (
          <Pressable
            onPress={onClearCatFilter}
            style={[styles.chip, styles.chipCat, shadows.card]}
          >
            <Text style={styles.chipCatText}>{activeCatName}</Text>
            <UiIcon name="x" size={16} color={colors.coral} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tools: {
    marginHorizontal: 16,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  monthLabel: {
    fontSize: 18,
    color: colors.ink,
    width: 104,
    flexShrink: 1,
    textAlign: 'center',
  },
  globalPill: {
    flexShrink: 1,
    height: layout.chipHeight,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.peachBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  globalPillText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.coral,
  },
  sortBtn: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    height: layout.chipHeight,
    paddingHorizontal: 12,
  },
  sortText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  pressedSoft: {
    backgroundColor: colors.fillSoft,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: layout.buttonHeight,
    backgroundColor: colors.card,
    borderRadius: radius.ctrl,
    paddingLeft: 12,
    paddingRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 0,
  },
  scopeToggle: {
    height: layout.chipHeight,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scopeToggleActive: {
    backgroundColor: colors.peachBg,
  },
  scopeToggleText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
  },
  scopeToggleTextActive: {
    color: colors.coral,
  },
  globalSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  summaryPart: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  globalSummaryText: {
    fontSize: 12,
    color: colors.ink3,
  },
  summaryOutNum: {
    fontSize: 12,
    color: colors.expense,
  },
  summaryInNum: {
    fontSize: 12,
    color: colors.income,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 12,
  },
  chip: {
    height: layout.chipHeight,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  chipTextActive: {
    color: '#ffffff',
  },
  chipCat: {
    gap: 4,
  },
  chipCatText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.coral,
  },
});
