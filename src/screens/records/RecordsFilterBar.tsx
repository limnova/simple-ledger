import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { CircleButton } from '../../components/ui/CircleButton';
import type { SortMode, TypeFilter } from '../../store/useUiStore';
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
  typeFilter: TypeFilter;
  activeCatName: string | null;
  onShiftMonth: (delta: number) => void;
  onToggleSort: () => void;
  onChangeSearch: (value: string) => void;
  onChangeTypeFilter: (type: TypeFilter) => void;
  onClearCatFilter: () => void;
}

export function RecordsFilterBar({
  month,
  sort,
  search,
  typeFilter,
  activeCatName,
  onShiftMonth,
  onToggleSort,
  onChangeSearch,
  onChangeTypeFilter,
  onClearCatFilter,
}: RecordsFilterBarProps) {
  return (
    <View style={styles.tools}>
      <View style={styles.monthRow}>
        <CircleButton
          icon="chevron-left"
          variant="card"
          accessibilityLabel="上个月"
          onPress={() => onShiftMonth(-1)}
        />
        <Text style={styles.monthLabel}>{monthLabel(month)}</Text>
        <CircleButton
          icon="chevron-right"
          variant="card"
          accessibilityLabel="下个月"
          onPress={() => onShiftMonth(1)}
        />
        <AppPressable
          onPress={onToggleSort}
          style={[styles.sortBtn, shadows.card]}
          pressedStyle={styles.pressedSoft}>
          <UiIcon name="sort" size={16} color={colors.ink3} />
          <Text style={styles.sortText}>{sort === 'time' ? '最新' : '金额'}</Text>
        </AppPressable>
      </View>

      <View style={[styles.searchBox, shadows.card]}>
        <UiIcon name="search" size={16} color={colors.ink3} />
        <TextInput
          value={search}
          onChangeText={onChangeSearch}
          placeholder="搜索备注或分类…"
          placeholderTextColor={colors.ink3}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {search.length > 0 ? (
          <Pressable
            hitSlop={8}
            onPress={() => onChangeSearch('')}
            accessibilityLabel="清空搜索">
            <UiIcon name="x" size={16} color={colors.ink3} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.chipRow}>
        {TYPE_CHIPS.map(item => {
          const active = typeFilter === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => onChangeTypeFilter(item.key)}
              style={[styles.chip, shadows.card, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}

        {activeCatName ? (
          <Pressable
            onPress={onClearCatFilter}
            style={[styles.chip, styles.chipCat, shadows.card]}>
            <Text style={styles.chipCatText}>{activeCatName}</Text>
            <UiIcon name="x" size={14} color={colors.coral} />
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
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
    minWidth: 104,
    textAlign: 'center',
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
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 0,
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
  chipActive: {
    backgroundColor: colors.coral,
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
