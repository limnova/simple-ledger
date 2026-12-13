import React from 'react';
import dayjs from 'dayjs';
import { StyleSheet, Text, View } from 'react-native';
import { CategoryBadge } from '../../components/icons/CategoryBadge';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import {
  categories,
  colors,
  layout,
  textStyles,
  typography,
} from '../../theme/tokens';
import type { LedgerRecord } from '../../types/ledger';
import { catOf } from '../../utils/ledger';

const shortcuts = [
  ...categories.expense
    .slice(0, 3)
    .map(category => ({ category, type: 'expense' as const })),
  { category: categories.income[0], type: 'income' as const },
];

interface MonthActivityProps {
  recent: LedgerRecord[];
  today: string;
  onViewAll: () => void;
}
export function MonthActivity({
  recent,
  today,
  onViewAll,
}: MonthActivityProps) {
  const custom = useLedgerStore(state => state.customCategories);
  const openDetail = useUiStore(state => state.openDetailSheet);
  const openRecord = useUiStore(state => state.openRecordSheet);

  if (!recent.length)
    return (
      <Card style={styles.card}>
        <Text style={textStyles.cardTitle}>记下本月第一笔</Text>
        <Text style={styles.hint}>选择分类后，直接输入金额</Text>
        <View style={styles.shortcuts}>
          {shortcuts.map(({ type, category }) => (
            <AppPressable
              key={category.key}
              style={styles.shortcut}
              pressedStyle={styles.pressed}
              accessibilityRole="button"
              onPress={() =>
                openRecord(null, false, { type, cat: category.key })
              }
            >
              <CategoryBadge
                name={category.icon}
                color={category.color}
                fill={category.fill}
              />
              <Text style={textStyles.label}>{category.name}</Text>
            </AppPressable>
          ))}
        </View>
      </Card>
    );
  return (
    <Card style={[styles.card, styles.list]}>
      <View style={styles.heading}>
        <Text style={textStyles.cardTitle}>最近账单</Text>
        <AppPressable
          accessibilityRole="button"
          onPress={onViewAll}
          style={styles.more}
          pressedStyle={styles.pressed}
        >
          <Text style={textStyles.label}>本月流水</Text>
          <UiIcon name="chevron-right" size={16} color={colors.ink2} />
        </AppPressable>
      </View>
      {recent.map(record => {
        const category = catOf(record.type, record.cat, custom);
        const date =
          record.date === today ? '今天' : dayjs(record.date).format('M月D日');
        const tint = colors[record.type];
        return (
          <AppPressable
            accessibilityRole="button"
            key={record.id}
            style={styles.row}
            pressedStyle={styles.pressed}
            onPress={() => openDetail(record.id)}
          >
            <CategoryBadge
              name={category.icon}
              color={category.color}
              fill={category.fill}
            />
            <View style={styles.body}>
              <Text numberOfLines={1} style={styles.title}>
                {record.note || category.name}
              </Text>
              <NumText numberOfLines={1} style={styles.meta}>
                {record.note ? category.name + ' · ' : ''}
                {date}
              </NumText>
            </View>
            <MoneyText
              cents={record.amount}
              prefix={record.type === 'income' ? '+¥' : '−¥'}
              maskColor={tint}
              maskVariant="pill"
              style={[styles.amount, { color: tint }]}
            />
          </AppPressable>
        );
      })}
    </Card>
  );
}
const styles = StyleSheet.create({
  card: { marginTop: 12, marginHorizontal: 16 },
  hint: { ...textStyles.label, marginTop: 4, fontWeight: '400' },
  shortcuts: { flexDirection: 'row', marginTop: 16 },
  shortcut: { flex: 1, alignItems: 'center', gap: 8 },
  list: { paddingVertical: 8 },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: layout.buttonHeight,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  body: { flex: 1 },
  title: { ...textStyles.label, color: colors.ink },
  meta: { ...textStyles.caption, color: colors.ink2 },
  amount: { maxWidth: '46%', fontSize: typography.numeral.md },
  pressed: { opacity: 0.7 },
});
