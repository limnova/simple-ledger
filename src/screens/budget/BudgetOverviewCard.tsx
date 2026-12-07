import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BudgetRing } from '../../components/charts/BudgetRing';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { AmountMask, MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors, layout, radius } from '../../theme/tokens';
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
    <Card style={styles.sectionCard}>
      <BudgetRing total={total} spent={spent} />

      <View style={styles.metaList}>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>总预算</Text>
          {total > 0 ? (
            <MoneyText
              cents={total}
              prefix="¥"
              style={styles.metaVal}
              maskColor={colors.ink}
              maskDotSize={4}
            />
          ) : (
            <Text style={styles.metaValText}>未设置</Text>
          )}
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>已支出</Text>
          <MoneyText
            cents={spent}
            prefix="¥"
            style={styles.metaVal}
            maskColor={colors.ink}
            maskDotSize={4}
          />
        </View>

        <View style={[styles.metaRow, styles.metaRowLast]}>
          <Text style={styles.metaLabel}>日均可用</Text>
          {total <= 0 ? (
            <Text style={styles.metaValText}>—</Text>
          ) : remain > 0 ? (
            <MoneyText
              cents={Math.floor(remain / daysLeft)}
              prefix="¥"
              style={styles.metaVal}
              maskColor={colors.ink}
              maskDotSize={4}
            />
          ) : privacy ? (
            <AmountMask color={colors.ink} dotSize={4} />
          ) : (
            <NumText style={styles.metaVal}>¥0.00</NumText>
          )}
        </View>
      </View>

      {/* 节奏对比 */}
      <View style={styles.paceWrap}>
        <View style={styles.paceRow}>
          <Text style={styles.paceLabel}>时间进度</Text>
          <View style={styles.paceBarTrack}>
            <View
              style={[
                styles.paceBarFill,
                {
                  width: `${Math.min(timePct * 100, 100)}%`,
                  backgroundColor: colors.line3,
                },
              ]}
            />
          </View>
          <NumText style={styles.pacePct}>{Math.round(timePct * 100)}%</NumText>
        </View>

        <View style={styles.paceRow}>
          <Text style={styles.paceLabel}>支出进度</Text>
          <View style={styles.paceBarTrack}>
            <View
              style={[
                styles.paceBarFill,
                {
                  width: `${Math.min(pct * 100, 100)}%`,
                  backgroundColor: spendBarColor,
                },
              ]}
            />
          </View>
          <NumText style={styles.pacePct}>{Math.round(pct * 100)}%</NumText>
        </View>

        <Text style={[styles.verdict, { color: verdictColor }]}>{verdictText}</Text>
      </View>

      {total > 0 && pct >= 1 ? (
        <View style={styles.alertBanner}>
          <UiIcon name="alert" size={16} color={colors.danger} />
          <Text style={styles.alertText}>本月支出已超出总预算，注意控制节奏</Text>
        </View>
      ) : null}

      <AppPressable
        onPress={onEditTotal}
        style={styles.editTotalBtn}
        pressedStyle={styles.editTotalBtnPressed}>
        <Text style={styles.editTotalBtnText}>调整总预算</Text>
      </AppPressable>
    </Card>
  );
}

export const BudgetOverviewCard = React.memo(BudgetOverviewCardImpl);

const styles = StyleSheet.create({
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  metaList: {
    marginTop: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderBottomColor: colors.line,
  },
  metaRowLast: {
    borderBottomWidth: 0,
  },
  metaLabel: {
    fontSize: 14,
    color: colors.ink2,
  },
  metaVal: {
    fontSize: 14,
    color: colors.ink,
  },
  metaValText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  paceWrap: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: 8,
  },
  paceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paceLabel: {
    width: 60,
    fontSize: 12,
    color: colors.ink2,
  },
  paceBarTrack: {
    flex: 1,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
    overflow: 'hidden',
  },
  paceBarFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  pacePct: {
    width: 40,
    textAlign: 'right',
    fontSize: 12,
    color: colors.ink2,
  },
  verdict: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 4,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerBg,
    borderRadius: radius.ctrl,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 12,
  },
  alertText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    color: colors.danger,
  },
  editTotalBtn: {
    marginTop: 16,
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editTotalBtnPressed: {
    backgroundColor: colors.line2,
  },
  editTotalBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
});
