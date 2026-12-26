import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { UiIcon } from '../../components/icons/UiIcon';
import { PEACH_GRADIENT_COLORS } from '../../components/ui/GradientButton';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { useLedgerStore } from '../../store/useLedgerStore';
import {
  colors,
  layout,
  radius,
  spacing,
  typography,
} from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { SHORT_THRESHOLD_CENTS } from '../../utils/format';
import { getMonthlyCover } from './monthlyCovers';

const LEFT_SCRIM_COLORS = [
  `${colors.ink}99`,
  `${colors.ink}80`,
  `${colors.ink}00`,
];
const LEFT_SCRIM_LOCATIONS = [0, 0.46, 0.72];
const BOTTOM_SCRIM_COLORS = [
  `${colors.ink}00`,
  `${colors.ink}B3`,
  `${colors.ink}CC`,
];
const BOTTOM_SCRIM_LOCATIONS = [0.45, 0.68, 1];
const SCRIM_START = { x: 0, y: 0 };
const LEFT_SCRIM_END = { x: 1, y: 0 };
const BOTTOM_SCRIM_END = { x: 0, y: 1 };
const RATIO_START = { x: 0, y: 0 };
const RATIO_END = { x: 1, y: 0 };

interface HomeHeroCardProps {
  month: number;
  balance: number;
  income: number;
  expense: number;
  ratioPct: number;
  /** 可选隐私覆盖（默认自动订阅 store，避免 HomeScreen 根组件订阅 privacy） */
  privacy?: boolean;
}

function FlowAmount({ type, cents }: { type: RecordType; cents: number }) {
  const isExpense = type === 'expense';
  return (
    <View style={styles.flow}>
      <UiIcon
        name={isExpense ? 'trend-down' : 'trend-up'}
        color={colors.card}
        size={16}
      />
      <Text style={styles.flowLabel}>{isExpense ? '支出' : '收入'}</Text>
      <MoneyText
        cents={cents}
        short={cents >= SHORT_THRESHOLD_CENTS}
        animated
        style={styles.flowAmount}
        maskVariant="light"
        maskColor={colors.card}
        maskMinHeight={24}
        maskStyle={styles.flowMask}
      />
    </View>
  );
}

/** 仅在消费占比条这一叶节点订阅 privacy，避免切换隐私模式重渲染整个首页与趋势图 */
const HeroRatioBar = React.memo(function HeroRatioBarInner({
  ratioPct,
  privacyOverride,
}: {
  ratioPct: number;
  privacyOverride?: boolean;
}) {
  const storePrivacy = useLedgerStore(s => s.privacy);
  const hidden = privacyOverride ?? storePrivacy;

  return (
    <View style={styles.ratio}>
      {!hidden ? (
        <>
          <View style={styles.track}>
            <LinearGradient
              colors={PEACH_GRADIENT_COLORS}
              start={RATIO_START}
              end={RATIO_END}
              style={[styles.fill, { width: `${Math.min(ratioPct, 100)}%` }]}
            />
          </View>
          <Text style={styles.ratioLabel}>
            支出占收入{' '}
            <NumText style={styles.ratioLabel}>{Math.round(ratioPct)}%</NumText>
          </Text>
        </>
      ) : null}
    </View>
  );
});

function HomeHeroCardInner({
  month,
  balance,
  income,
  expense,
  ratioPct,
  privacy,
}: HomeHeroCardProps) {
  return (
    <View style={styles.cover}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image
          source={getMonthlyCover(month)}
          resizeMode="cover"
          style={styles.image}
          accessible={false}
        />
        <LinearGradient
          colors={LEFT_SCRIM_COLORS}
          locations={LEFT_SCRIM_LOCATIONS}
          start={SCRIM_START}
          end={LEFT_SCRIM_END}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={BOTTOM_SCRIM_COLORS}
          locations={BOTTOM_SCRIM_LOCATIONS}
          start={SCRIM_START}
          end={BOTTOM_SCRIM_END}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <Text style={styles.label}>本月结余（元）</Text>
      <MoneyText
        cents={balance}
        animated
        style={styles.balance}
        maskVariant="hero"
        maskColor={colors.card}
        maskMinHeight={44}
      />
      <View style={styles.footer}>
        <View style={styles.flows}>
          <FlowAmount type="expense" cents={expense} />
          <FlowAmount type="income" cents={income} />
        </View>
        {income > 0 ? (
          <HeroRatioBar ratioPct={ratioPct} privacyOverride={privacy} />
        ) : null}
      </View>
    </View>
  );
}

export const HomeHeroCard = React.memo(HomeHeroCardInner);
HomeHeroCard.displayName = 'HomeHeroCard';

const styles = StyleSheet.create({
  cover: {
    marginHorizontal: spacing.gutter,
    minHeight: layout.heroHeight,
    paddingHorizontal: spacing.s4,
    paddingTop: spacing.s5,
    paddingBottom: spacing.s4,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.ink,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  label: {
    lineHeight: 20,
    marginBottom: spacing.s2,
    color: colors.card,
    fontSize: typography.text.body,
    fontWeight: '500',
  },
  balance: {
    width: '62%',
    fontSize: typography.numeral['2xl'],
    lineHeight: 44,
    color: colors.card,
  },
  footer: { flexGrow: 1, justifyContent: 'flex-end', paddingTop: spacing.s4 },
  flows: { flexDirection: 'row', gap: spacing.s2 },
  flow: {
    flex: 1,
    minHeight: layout.segHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s1,
    backgroundColor: `${colors.card}24`,
    borderRadius: radius.ctrl,
    paddingHorizontal: spacing.s2,
  },
  flowLabel: { fontSize: typography.text.body, color: colors.card },
  ratioLabel: { fontSize: typography.text.sub, color: colors.card },
  flowMask: { marginLeft: 'auto' },
  flowAmount: {
    flex: 1,
    textAlign: 'right',
    fontSize: typography.numeral.md,
    lineHeight: 24,
    color: colors.card,
  },
  ratio: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 16,
    gap: spacing.s2,
    marginTop: spacing.s2,
  },
  track: {
    flex: 1,
    height: spacing.s1,
    backgroundColor: `${colors.card}40`,
    borderRadius: radius.pill,
  },
  fill: { height: '100%', borderRadius: radius.pill },
});
