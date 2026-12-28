import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppPressable } from '../../components/ui/AppPressable';
import { NumText } from '../../components/ui/NumText';
import { colors, radius } from '../../theme/tokens';
import { describeDayKind, type CalendarDayInfo } from '../../utils/cnCalendar';
import { fmtCalendarAmount, type DailyTotals } from './useRecordsCalendar';

export const BADGE_REST_BG = 'rgba(47, 164, 122, 0.14)';
export const BADGE_WORK_BG = 'rgba(233, 147, 47, 0.16)';

interface CalendarDayCellProps {
  info: CalendarDayInfo;
  totals?: DailyTotals;
  isToday: boolean;
  isSelected: boolean;
  isFuture: boolean;
  privacy: boolean;
  onPress: (date: string) => void;
}

function CalendarDayCellInner({
  info,
  totals,
  isToday,
  isSelected,
  isFuture,
  privacy,
  onPress,
}: CalendarDayCellProps) {
  const handlePress = useCallback(() => onPress(info.date), [info.date, onPress]);
  const hasOut = (totals?.out ?? 0) > 0;
  const hasIn = (totals?.in ?? 0) > 0;
  const hasActivity = hasOut || hasIn;
  const isRestDay = !info.effectiveIsWorkday;

  const badgeStyle =
    info.badge === '休'
      ? styles.badgeRest
      : info.badge === '班'
        ? styles.badgeWork
        : null;
  const badgeTextStyle =
    info.badge === '休' ? styles.badgeRestText : styles.badgeWorkText;

  return (
    <AppPressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={`${info.date}，${describeDayKind(info)}`}
      onPress={handlePress}
      style={[
        styles.cell,
        isToday && !isSelected ? styles.cellToday : null,
        isSelected ? styles.cellSelected : null,
        isFuture && !isSelected ? styles.cellFuture : null,
      ]}
      pressedStyle={styles.cellPressed}>
      <View style={styles.cellTop}>
        <NumText
          style={[
            styles.dayNum,
            isRestDay ? styles.dayNumRest : null,
            isToday || isSelected ? styles.dayNumAccent : null,
          ]}>
          {info.day}
        </NumText>
        {info.badge ? (
          <View style={[styles.badge, badgeStyle]}>
            <Text style={[styles.badgeText, badgeTextStyle]}>{info.badge}</Text>
            {info.override ? <View style={styles.overrideDot} /> : null}
          </View>
        ) : null}
      </View>

      <View style={styles.cellBottom}>
        {hasActivity ? (
          privacy ? (
            <View style={styles.privacyDots}>
              {hasOut ? <View style={[styles.dot, styles.dotExpense]} /> : null}
              {hasIn ? <View style={[styles.dot, styles.dotIncome]} /> : null}
            </View>
          ) : (
            <>
              {hasOut ? (
                <NumText
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  style={[styles.amtText, styles.amtExpense]}>
                  -{fmtCalendarAmount(totals!.out)}
                </NumText>
              ) : null}
              {hasIn ? (
                <NumText
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  style={[styles.amtText, styles.amtIncome]}>
                  +{fmtCalendarAmount(totals!.in)}
                </NumText>
              ) : null}
            </>
          )
        ) : info.holidayName ? (
          <Text numberOfLines={1} style={styles.holidayText}>
            {info.holidayName}
          </Text>
        ) : null}
      </View>
    </AppPressable>
  );
}

export const CalendarDayCell = React.memo(CalendarDayCellInner);
CalendarDayCell.displayName = 'CalendarDayCell';

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    minHeight: 54,
    borderRadius: radius.ctrl,
    paddingTop: 5,
    paddingBottom: 4,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cellToday: {
    borderColor: colors.peach1,
    backgroundColor: colors.fillSoft,
  },
  cellSelected: {
    backgroundColor: colors.peachBg,
    borderColor: colors.coral,
  },
  cellFuture: {
    opacity: 0.52,
  },
  cellPressed: {
    backgroundColor: colors.fill,
  },
  cellTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayNum: {
    fontSize: 14,
    lineHeight: 18,
    color: colors.ink,
  },
  dayNumRest: {
    color: colors.ink2,
  },
  dayNumAccent: {
    color: colors.coralDeep,
  },
  badge: {
    position: 'relative',
    minWidth: 14,
    height: 14,
    borderRadius: 4,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRest: {
    backgroundColor: BADGE_REST_BG,
  },
  badgeWork: {
    backgroundColor: BADGE_WORK_BG,
  },
  badgeText: {
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '500',
  },
  badgeRestText: {
    color: colors.ok,
  },
  badgeWorkText: {
    color: colors.warn,
  },
  overrideDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.coral,
  },
  cellBottom: {
    minHeight: 22,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  amtText: {
    fontSize: 10,
    lineHeight: 11,
  },
  amtExpense: {
    color: colors.expense,
  },
  amtIncome: {
    color: colors.income,
  },
  holidayText: {
    fontSize: 10,
    lineHeight: 12,
    color: colors.ok,
  },
  privacyDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  dotExpense: {
    backgroundColor: colors.expense,
  },
  dotIncome: {
    backgroundColor: colors.income,
  },
});
