import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CategoryBadge } from '../../components/icons/CategoryBadge';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors, radius, textStyles } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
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

  return (
    <Card style={styles.sectionCard}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>{title}</Text>
        <View style={styles.cardMeta}>
          <NumText style={styles.cardMetaNum}>{count}</NumText>
          <Text style={styles.cardMetaText}> 笔 · 共 </Text>
          <MoneyText
            cents={totalCents}
            style={[
              styles.cardMetaNum,
              isIncome ? styles.metaIncome : styles.metaExpense,
            ]}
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
        <View style={styles.rankList}>
          {items.map((item, idx) => (
            <AppPressable
              key={item.cat.key}
              onPress={() => onPressItem(item.cat.key)}
              style={[
                styles.rankRow,
                idx === items.length - 1 && styles.rankRowLast,
              ]}
              pressedStyle={styles.rowPressed}
            >
              <NumText style={styles.rankIdx}>{idx + 1}</NumText>
              <CategoryBadge
                name={item.cat.icon}
                color={item.cat.color}
                fill={item.cat.fill}
              />
              <View style={styles.rankMain}>
                <View style={styles.rankHead}>
                  <Text style={styles.rankName} numberOfLines={1}>
                    {item.cat.name}
                  </Text>
                  <NumText style={styles.rankCnt}>{item.count} 笔</NumText>
                </View>
                <View style={styles.rankBarTrack}>
                  <View
                    style={[
                      styles.rankBarFill,
                      {
                        width: `${item.pct}%`,
                        backgroundColor: item.cat.color,
                      },
                    ]}
                  />
                </View>
              </View>
              <MoneyText
                cents={item.val}
                style={[styles.rankAmt, isIncome && styles.rankAmtIncome]}
                maskVariant="pill"
                maskColor={totalColor}
              />
            </AppPressable>
          ))}
        </View>
      )}

      {moreLabel && onPressMore ? (
        <AppPressable
          onPress={onPressMore}
          style={styles.cardMore}
          pressedStyle={styles.rowPressed}
        >
          <Text style={styles.cardMoreText}>{moreLabel}</Text>
          <UiIcon name="chevron-right" size={16} color={colors.ink3} />
        </AppPressable>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  cardTitle: textStyles.cardTitle,
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardMetaText: {
    fontSize: 12,
    color: colors.ink3,
  },
  cardMetaNum: {
    fontSize: 14,
    color: colors.ink2,
  },
  metaExpense: {
    color: colors.expense,
  },
  metaIncome: {
    color: colors.income,
  },
  rankList: {
    marginTop: 4,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rankRowLast: {
    borderBottomWidth: 0,
  },
  rowPressed: {
    backgroundColor: colors.fillSoft,
  },
  rankIdx: {
    width: 16,
    fontSize: 14,
    color: colors.ink3,
    textAlign: 'center',
  },
  rankMain: {
    flex: 1,
    minWidth: 0,
  },
  rankHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginBottom: 4,
  },
  rankName: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  rankCnt: {
    fontSize: 12,
    color: colors.ink3,
    fontFamily: 'BarlowSemiCondensed-Medium',
  },
  rankBarTrack: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
    overflow: 'hidden',
  },
  rankBarFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  rankAmt: {
    maxWidth: '35%',
    fontSize: 18,
    color: colors.expense,
  },
  rankAmtIncome: {
    color: colors.income,
  },
  cardMore: {
    marginTop: 8,
    marginHorizontal: -16,
    marginBottom: -16,
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
  },
  cardMoreText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
});
