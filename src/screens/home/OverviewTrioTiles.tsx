import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { MoneyText } from '../../components/ui/MoneyText';
import { colors, textStyles, typography } from '../../theme/tokens';
import { SHORT_THRESHOLD_CENTS } from '../../utils/format';
import type { HomeTrioStats } from './useHomeStats';

interface OverviewTrioTilesProps {
  trio: HomeTrioStats;
  onPressToday: () => void;
  onPressWeek: () => void;
  onPressYear: () => void;
}

interface TrioTileProps {
  label: string;
  out: number;
  income: number;
  narrow: boolean;
  hasDivider: boolean;
  onPress: () => void;
}

function TrioTile({
  label,
  out,
  income,
  narrow,
  hasDivider,
  onPress,
}: TrioTileProps) {
  return (
    <AppPressable
      accessibilityRole="button"
      style={[
        narrow ? styles.row : styles.column,
        hasDivider ? styles.divider : null,
      ]}
      onPress={onPress}
      pressedStyle={styles.pressed}>
      <View style={styles.head}>
        <Text style={styles.label}>{label}支出</Text>
        <UiIcon name="chevron-right" size={16} color={colors.ink3} />
      </View>
      <MoneyText
        cents={out}
        short={out >= SHORT_THRESHOLD_CENTS}
        style={styles.out}
        maskColor={colors.expense}
        maskMinHeight={28}
      />
      <View style={styles.head}>
        <Text style={styles.label}>收入</Text>
        <MoneyText
          cents={income}
          short={income >= SHORT_THRESHOLD_CENTS}
          style={styles.income}
          maskColor={colors.income}
          maskMinHeight={20}
          maskDotSize={3.5}
        />
      </View>
    </AppPressable>
  );
}

function OverviewTrioTilesInner({
  trio,
  onPressToday,
  onPressWeek,
  onPressYear,
}: OverviewTrioTilesProps) {
  const { width, fontScale } = useWindowDimensions();
  const narrow = width / fontScale < 320;

  return (
    <Card style={[styles.card, narrow ? styles.stacked : null]}>
      <TrioTile
        label="今天"
        out={trio.todayOut}
        income={trio.todayIn}
        narrow={narrow}
        hasDivider={false}
        onPress={onPressToday}
      />
      <TrioTile
        label="本周"
        out={trio.weekOut}
        income={trio.weekIn}
        narrow={narrow}
        hasDivider={!narrow}
        onPress={onPressWeek}
      />
      <TrioTile
        label="本年"
        out={trio.yearOut}
        income={trio.yearIn}
        narrow={narrow}
        hasDivider={!narrow}
        onPress={onPressYear}
      />
    </Card>
  );
}

export const OverviewTrioTiles = React.memo(OverviewTrioTilesInner);
OverviewTrioTiles.displayName = 'OverviewTrioTiles';

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 4,
    flexDirection: 'row',
  },
  stacked: {
    flexDirection: 'column',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  column: { flex: 1, paddingHorizontal: 12, gap: 4 },
  divider: { borderLeftColor: colors.line, borderLeftWidth: 1 },
  head: { flexDirection: 'row', gap: 4, alignItems: 'center', flexShrink: 1 },
  label: { ...textStyles.caption, color: colors.ink2 },
  out: {
    fontSize: typography.numeral.lg,
    lineHeight: 28,
    color: colors.expense,
    flexShrink: 1,
  },
  income: {
    fontSize: typography.numeral.sm,
    lineHeight: 20,
    color: colors.income,
    flexShrink: 1,
  },
  pressed: { opacity: 0.7 },
});
