import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import type { SearchScope, SortMode, TypeFilter } from '../../store/useUiStore';
import { colors, layout, radius, shadows } from '../../theme/tokens';

const TYPE_CHIPS: readonly { key: TypeFilter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'expense', label: '支出' },
  { key: 'income', label: '收入' },
];

interface RecordsFilterBarProps {
  scopeLabel: string;
  sort: SortMode;
  search: string;
  searchScope: SearchScope;
  typeFilter: TypeFilter;
  activeCatName: string | null;
  onToggleSort: () => void;
  onChangeSearch: (value: string) => void;
  onChangeSearchScope: (scope: SearchScope) => void;
  onChangeTypeFilter: (type: TypeFilter) => void;
  onClearCatFilter: () => void;
}

function RecordsFilterBarInner({
  scopeLabel,
  sort,
  search,
  searchScope,
  typeFilter,
  activeCatName,
  onToggleSort,
  onChangeSearch,
  onChangeSearchScope,
  onChangeTypeFilter,
  onClearCatFilter,
}: RecordsFilterBarProps) {
  const isGlobal = searchScope === 'all';

  return (
    <View style={styles.tools}>
      <View style={[styles.searchBox, shadows.card]}>
        <UiIcon name="search" size={20} color={colors.ink2} />
        <TextInput
          value={search}
          onChangeText={onChangeSearch}
          placeholder="搜索备注或分类"
          accessibilityLabel="搜索备注或分类"
          placeholderTextColor={colors.ink3}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {search.length > 0 ? (
          <AppPressable
            accessibilityRole="button"
            hitSlop={layout.hitSlop}
            style={styles.clear}
            pressedStyle={styles.pressedOpacity}
            onPress={() => onChangeSearch('')}
            accessibilityLabel="清空搜索">
            <UiIcon name="x" size={16} color={colors.ink3} />
          </AppPressable>
        ) : null}
        <AppPressable
          hitSlop={layout.hitSlop}
          accessibilityRole="button"
          onPress={() => onChangeSearchScope(isGlobal ? 'month' : 'all')}
          accessibilityLabel={
            isGlobal ? '切换为按月搜索' : '切换为跨月搜索全部'
          }
          style={[
            styles.scopeToggle,
            isGlobal ? styles.scopeToggleActive : null,
          ]}
          pressedStyle={styles.pressedOpacity}>
          <Text
            style={[
              styles.scopeToggleText,
              isGlobal ? styles.scopeToggleTextActive : null,
            ]}>
            {scopeLabel}
          </Text>
        </AppPressable>
      </View>

      <View style={styles.chipRow}>
        {TYPE_CHIPS.map(item => {
          const active = typeFilter === item.key;
          const activeBgStyle =
            item.key === 'all'
              ? styles.chipActiveAll
              : item.key === 'expense'
                ? styles.chipActiveExpense
                : styles.chipActiveIncome;
          return (
            <AppPressable
              key={item.key}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              hitSlop={layout.hitSlop}
              onPress={() => onChangeTypeFilter(item.key)}
              style={[
                styles.chip,
                shadows.card,
                active ? activeBgStyle : null,
              ]}
              pressedStyle={styles.pressedOpacity}>
              <Text
                style={[
                  styles.chipText,
                  active ? styles.chipTextActive : null,
                ]}>
                {item.label}
              </Text>
            </AppPressable>
          );
        })}

        <AppPressable
          accessibilityRole="button"
          accessibilityLabel={sort === 'time' ? '按金额排序' : '按时间排序'}
          hitSlop={layout.hitSlop}
          onPress={onToggleSort}
          style={[styles.sortBtn, shadows.card]}
          pressedStyle={styles.pressedSoft}>
          <UiIcon name="sort" size={20} color={colors.ink2} />
          <Text style={styles.sortText}>
            {sort === 'time' ? '最新' : '金额'}
          </Text>
        </AppPressable>

        {activeCatName ? (
          <AppPressable
            accessibilityRole="button"
            accessibilityLabel="清除分类筛选"
            hitSlop={layout.hitSlop}
            onPress={onClearCatFilter}
            style={[styles.chip, styles.chipCat, shadows.card]}
            pressedStyle={styles.pressedSoft}>
            <Text style={styles.chipCatText}>{activeCatName}</Text>
            <UiIcon name="x" size={16} color={colors.coral} />
          </AppPressable>
        ) : null}
      </View>
    </View>
  );
}

export const RecordsFilterBar = React.memo(RecordsFilterBarInner);
RecordsFilterBar.displayName = 'RecordsFilterBar';

const styles = StyleSheet.create({
  clear: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tools: {
    marginHorizontal: 16,
  },
  sortBtn: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    minHeight: layout.circSize,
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
  pressedOpacity: {
    opacity: 0.8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: layout.buttonHeight,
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
    minHeight: layout.circSize,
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
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 12,
  },
  chip: {
    minHeight: layout.circSize,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActiveAll: {
    backgroundColor: colors.coral,
  },
  chipActiveExpense: {
    backgroundColor: colors.expense,
  },
  chipActiveIncome: {
    backgroundColor: colors.income,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  chipTextActive: {
    color: colors.card,
  },
  chipCat: { maxWidth: '100%', gap: 4 },
  chipCatText: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.coral,
  },
});
