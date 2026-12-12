import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { UiIcon } from '../../components/icons/UiIcon';
import { CircleButton } from '../../components/ui/CircleButton';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import {
  colors,
  layout,
  radius,
  spacing,
  typography,
} from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';

const cover = require('../../assets/images/ledger-cover.jpg');

interface HomeHeroCardProps {
  balance: number;
  income: number;
  expense: number;
  ratioPct: number;
  privacy: boolean;
  onTogglePrivacy: () => void;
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
        short={cents >= 1000000}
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

export function HomeHeroCard({
  balance,
  income,
  expense,
  ratioPct,
  privacy,
  onTogglePrivacy,
}: HomeHeroCardProps) {
  return (
    <View style={styles.cover}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={cover} resizeMode="cover" style={styles.image} />
        <LinearGradient
          colors={[`${colors.ink}99`, `${colors.ink}66`, `${colors.ink}00`]}
          locations={[0, 0.36, 0.7]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.3 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View style={styles.labelRow}>
        <Text style={styles.label}>本月结余（元）</Text>
        <CircleButton
          icon={privacy ? 'eye-off' : 'eye'}
          iconSize={20}
          variant="heroEye"
          accessibilityLabel={privacy ? '显示金额' : '隐藏金额'}
          onPress={onTogglePrivacy}
        />
      </View>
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
        {income > 0 && (
          <View style={styles.ratio}>
            {!privacy ? (
              <>
                <View style={styles.track}>
                  <LinearGradient
                    colors={[colors.peach1, colors.peach2]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[
                      styles.fill,
                      { width: `${Math.min(ratioPct, 100)}%` },
                    ]}
                  />
                </View>
                <Text style={styles.ratioLabel}>
                  支出占收入{' '}
                  <NumText style={styles.ratioLabel}>
                    {Math.round(ratioPct)}%
                  </NumText>
                </Text>
              </>
            ) : null}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    marginHorizontal: spacing.gutter,
    marginTop: spacing.s2,
    minHeight: layout.heroHeight,
    paddingHorizontal: spacing.s4,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s4,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.ink,
  },
  image: {
    alignSelf: 'flex-end',
    height: '100%',
    aspectRatio: 2,
    minWidth: '100%',
  },
  labelRow: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  label: {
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
