import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CategoryBadge } from '../../components/icons/CategoryBadge';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { MoneyText } from '../../components/ui/MoneyText';
import {
  colors,
  radius,
  textStyles,
  typography,
  type CategoryMeta,
} from '../../theme/tokens';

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
    <Card style={styles.sectionCard}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>分类预算</Text>
        {total > 0 ? (
          <View style={styles.allocSubRow}>
            <Text style={styles.cardSub}>已分配 </Text>
            <MoneyText
              cents={allocTotal}
              short
              prefix="¥"
              style={styles.cardSubNum}
              maskColor={colors.ink3}
              maskDotSize={3.5}
            />
            <Text style={styles.cardSub}> / 总 </Text>
            <MoneyText
              cents={total}
              short
              prefix="¥"
              style={styles.cardSubNum}
              maskColor={colors.ink3}
              maskDotSize={3.5}
            />
          </View>
        ) : (
          <Text style={styles.cardSub}>点击设置</Text>
        )}
      </View>

      <View style={styles.catList}>
        {sortedCats.map((c, idx) => {
          const b = catBudgets[c.key] ?? 0;
          const sp = catSpent.get(c.key) ?? 0;
          const over = b > 0 && sp > b;
          const p = b > 0 ? Math.min(sp / b, 1) : 0;
          const barColor = over
            ? colors.danger
            : p >= 0.75
            ? colors.warn
            : c.color;

          return (
            <AppPressable
              key={c.key}
              accessibilityRole="button"
              onPress={() => onPressCategory(c.key)}
              style={[
                styles.catRow,
                idx === sortedCats.length - 1 && styles.catRowLast,
              ]}
              pressedStyle={styles.catRowPressed}
            >
              <CategoryBadge name={c.icon} color={c.color} fill={c.fill} />
              <View style={styles.catMain}>
                <View style={styles.catTop}>
                  <Text style={styles.catName}>{c.name}</Text>
                  {b > 0 ? (
                    <View style={styles.catNumRow}>
                      <MoneyText
                        cents={sp}
                        short
                        prefix="¥"
                        style={[
                          styles.catNumStrong,
                          over ? styles.dangerText : null,
                        ]}
                        maskColor={over ? colors.danger : colors.ink2}
                        maskDotSize={3.5}
                      />
                      <Text
                        style={[
                          styles.catNumLight,
                          over ? styles.dangerText : null,
                        ]}>
                        {' '}
                        /{' '}
                      </Text>
                      <MoneyText
                        cents={b}
                        short
                        style={[
                          styles.catNumLight,
                          over ? styles.dangerText : null,
                        ]}
                        maskColor={over ? colors.danger : colors.ink2}
                        maskDotSize={3.5}
                      />
                      {over ? (
                        <Text style={styles.catOverTag}> · 超支</Text>
                      ) : null}
                    </View>
                  ) : (
                    <View style={styles.catNumRow}>
                      {sp > 0 ? (
                        <>
                          <Text style={styles.catUnset}>已花 </Text>
                          <MoneyText
                            cents={sp}
                            short
                            prefix="¥"
                            style={styles.catUnsetNum}
                            maskColor={colors.ink3}
                            maskDotSize={3.5}
                          />
                          <Text style={styles.catUnset}> · </Text>
                        </>
                      ) : null}
                      <Text style={styles.catUnset}>未设置</Text>
                    </View>
                  )}
                </View>

                {b > 0 ? (
                  <View style={styles.catBarTrack}>
                    <View
                      style={[
                        styles.catBarFill,
                        { width: `${p * 100}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>
                ) : null}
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
  allocSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  cardSub: {
    fontSize: 12,
    color: colors.ink3,
  },
  cardSubNum: {
    fontSize: 12,
    color: colors.ink3,
  },
  catList: {
    marginTop: 4,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  catRowLast: {
    borderBottomWidth: 0,
  },
  catRowPressed: {
    backgroundColor: colors.fillSoft,
  },
  catMain: {
    flex: 1,
    minWidth: 0,
  },
  catTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: 8,
    rowGap: 4,
  },
  catName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  catNumRow: { flexWrap: 'wrap', flexDirection: 'row', alignItems: 'center' },
  catNumStrong: {
    fontSize: 14,
    color: colors.ink2,
  },
  catNumLight: {
    fontSize: 14,
    color: colors.ink2,
    fontFamily: typography.numFamily.regular,
  },
  dangerText: {
    color: colors.danger,
  },
  catOverTag: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.danger,
  },
  catUnset: {
    fontSize: 12,
    color: colors.ink3,
  },
  catUnsetNum: {
    fontSize: 14,
    color: colors.ink2,
    fontFamily: typography.numFamily.regular,
  },
  catBarTrack: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
    marginTop: 6,
    overflow: 'hidden',
  },
  catBarFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
