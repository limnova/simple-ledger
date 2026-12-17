import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { BudgetRing } from '../../components/charts/BudgetRing';
import { CatIcon } from '../../components/icons/CatIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import {
  colors,
  iconPalettes,
  layout,
  radius,
  textStyles,
} from '../../theme/tokens';
import type { BudgetStats } from './useBudgetStats';

interface BudgetOverviewCardProps {
  stats: BudgetStats;
  onEditTotal: () => void;
}

function BudgetOverviewCardImpl({
  stats,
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

  const { width, fontScale } = useWindowDimensions();
  const wide = width / fontScale >= 400;
  if (!total)
    return (
      <Card style={styles.sectionCard}>
        <View style={styles.setup}>
          <CatIcon
            name="wallet"
            size={44}
            color={iconPalettes.coral.color}
            fill={iconPalettes.coral.fill}
          />
          <View style={styles.body}>
            <Text style={textStyles.cardTitle}>设置月预算</Text>
            <Text style={styles.hint}>
              根据剩余额度和天数，计算每天可用的金额
            </Text>
          </View>
        </View>
        <View style={styles.spent}>
          <Text style={textStyles.label}>本月已支出</Text>
          <MoneyText
            cents={spent}
            prefix="¥"
            style={styles.spentValue}
            maskColor={colors.expense}
            maskMinHeight={28}
          />
        </View>
        <AppPressable
          accessibilityRole="button"
          onPress={onEditTotal}
          style={[styles.editTotalBtn, styles.setupBtn]}
          pressedStyle={styles.pressed}
        >
          <Text style={styles.setupBtnText}>设置总预算</Text>
        </AppPressable>
      </Card>
    );
  const metrics = [
    { label: '总预算', value: total },
    { label: '已支出', value: spent },
    { label: '日均可用', value: Math.floor(Math.max(0, remain) / daysLeft) },
  ];
  return (
    <Card style={styles.sectionCard}>
      <View style={wide && styles.setup}>
        <BudgetRing total={total} spent={spent} />
        <View style={wide && styles.body}>
          {metrics.map(({ label, value }) => (
            <View key={label} style={styles.metaRow}>
              <Text style={styles.metaLabel}>{label}</Text>
              <MoneyText
                cents={value}
                prefix="¥"
                style={styles.metaVal}
                maskColor={colors.ink}
                maskDotSize={4}
                maskMinHeight={20}
              />
            </View>
          ))}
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

        <Text style={[styles.verdict, { color: verdictColor }]}>
          {verdictText}
        </Text>
      </View>

      <AppPressable
        accessibilityRole="button"
        onPress={onEditTotal}
        style={styles.editTotalBtn}
        pressedStyle={styles.editTotalBtnPressed}
      >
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
  setup: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  body: { flex: 1 },
  hint: { ...textStyles.label, fontWeight: '400', marginTop: 4 },
  spent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: 8,
  },
  spentValue: {
    fontSize: 24,
    lineHeight: 28,
    color: colors.expense,
    flexShrink: 1,
  },
  setupBtn: { backgroundColor: colors.coralDeep },
  setupBtnText: { ...textStyles.label, color: colors.card },
  pressed: { opacity: 0.8 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    gap: 8,
  },
  metaLabel: textStyles.label,
  metaVal: { fontSize: 18, lineHeight: 20, color: colors.ink, flexShrink: 1 },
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
    minWidth: 40,
    textAlign: 'right',
    fontSize: 12,
    color: colors.ink2,
  },
  verdict: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 4,
  },
  editTotalBtn: {
    marginTop: 16,
    minHeight: layout.buttonHeight,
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
