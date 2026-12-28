import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { NumText } from '../../components/ui/NumText';
import { colors, layout, radius, textStyles } from '../../theme/tokens';
import type { DayOverride, DayOverrides, LedgerRecord } from '../../types/ledger';
import {
  CALENDAR_WEEKDAY_HEADERS,
  describeDayKind,
} from '../../utils/cnCalendar';
import { formatShortMonthDay, WEEKDAYS, type YearMonth } from '../../utils/ledger';
import {
  BADGE_REST_BG,
  BADGE_WORK_BG,
  CalendarDayCell,
} from './CalendarDayCell';
import { useRecordsCalendar } from './useRecordsCalendar';

interface RecordsCalendarCardProps {
  month: YearMonth;
  today: string;
  records: readonly LedgerRecord[];
  dayOverrides: DayOverrides;
  privacy: boolean;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onSetDayOverride: (date: string, override: DayOverride | null) => void;
}

function RecordsCalendarCardInner({
  month,
  today,
  records,
  dayOverrides,
  privacy,
  selectedDate,
  onSelectDate,
  onSetDayOverride,
}: RecordsCalendarCardProps) {
  const { weeks, dailyTotals, counts, selectedInfo } = useRecordsCalendar(
    records,
    month,
    dayOverrides,
    selectedDate,
  );

  const handleToggleOverride = useCallback(() => {
    if (!selectedInfo) {
      return;
    }
    const target: DayOverride = selectedInfo.effectiveIsWorkday
      ? 'rest'
      : 'workday';
    const baseIsWorkday =
      selectedInfo.baseKind === 'workday' || selectedInfo.baseKind === 'lieu';
    const targetIsWorkday = target === 'workday';
    onSetDayOverride(
      selectedInfo.date,
      targetIsWorkday === baseIsWorkday ? null : target,
    );
  }, [onSetDayOverride, selectedInfo]);

  const handleResetOverride = useCallback(() => {
    if (!selectedInfo) {
      return;
    }
    onSetDayOverride(selectedInfo.date, null);
  }, [onSetDayOverride, selectedInfo]);

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.summaryText}>
          工作日 <NumText style={styles.summaryNum}>{counts.workdays}</NumText>{' '}
          天 · 休 <NumText style={styles.summaryNum}>{counts.restDays}</NumText>{' '}
          天
        </Text>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.badge, styles.badgeRest]}>
              <Text style={[styles.badgeText, styles.badgeRestText]}>休</Text>
            </View>
            <Text style={styles.legendText}>节假日</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.badge, styles.badgeWork]}>
              <Text style={[styles.badgeText, styles.badgeWorkText]}>班</Text>
            </View>
            <Text style={styles.legendText}>补班</Text>
          </View>
        </View>
      </View>

      <View style={styles.weekdayRow}>
        {CALENDAR_WEEKDAY_HEADERS.map((label, idx) => (
          <View key={label} style={styles.weekdayCell}>
            <Text
              style={[
                styles.weekdayText,
                idx >= 5 ? styles.weekdayWeekend : null,
              ]}>
              {label}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((week, rowIdx) => (
          <View key={`w-${rowIdx}`} style={styles.weekRow}>
            {week.map((cell, colIdx) => {
              if (!cell) {
                return (
                  <View key={`e-${rowIdx}-${colIdx}`} style={styles.emptyCell} />
                );
              }
              return (
                <CalendarDayCell
                  key={cell.date}
                  info={cell}
                  totals={dailyTotals.get(cell.date)}
                  isToday={cell.date === today}
                  isSelected={cell.date === selectedDate}
                  isFuture={cell.date > today}
                  privacy={privacy}
                  onPress={onSelectDate}
                />
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        {selectedInfo ? (
          <View style={styles.actionRow}>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle} numberOfLines={1}>
                {formatShortMonthDay(selectedInfo.date)}{' '}
                {WEEKDAYS[selectedInfo.weekday]}
              </Text>
              <Text style={styles.actionSub} numberOfLines={1}>
                {describeDayKind(selectedInfo)}
              </Text>
            </View>
            <View style={styles.actionButtons}>
              {selectedInfo.override ? (
                <AppPressable
                  accessibilityRole="button"
                  hitSlop={layout.hitSlop}
                  onPress={handleResetOverride}
                  style={styles.resetBtn}
                  pressedStyle={styles.btnPressed}>
                  <Text style={styles.resetBtnText}>恢复默认</Text>
                </AppPressable>
              ) : null}
              <AppPressable
                accessibilityRole="button"
                hitSlop={layout.hitSlop}
                onPress={handleToggleOverride}
                style={[
                  styles.overrideBtn,
                  selectedInfo.effectiveIsWorkday
                    ? styles.overrideBtnRest
                    : styles.overrideBtnWork,
                ]}
                pressedStyle={styles.btnPressed}>
                <Text
                  style={[
                    styles.overrideBtnText,
                    selectedInfo.effectiveIsWorkday
                      ? styles.badgeRestText
                      : styles.badgeWorkText,
                  ]}>
                  {selectedInfo.effectiveIsWorkday ? '标为休' : '标为班'}
                </Text>
              </AppPressable>
            </View>
          </View>
        ) : (
          <Text style={styles.hintText}>
            点选日期筛选当天账单，选中后可手动标为休/班
          </Text>
        )}
      </View>
    </Card>
  );
}

export const RecordsCalendarCard = React.memo(RecordsCalendarCardInner);
RecordsCalendarCard.displayName = 'RecordsCalendarCard';

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 10,
    gap: 8,
  },
  summaryText: {
    ...textStyles.caption,
    color: colors.ink2,
  },
  summaryNum: {
    fontSize: 13,
    color: colors.ink,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendText: {
    fontSize: 11,
    color: colors.ink3,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink3,
  },
  weekdayWeekend: {
    color: colors.coral,
  },
  grid: {
    gap: 4,
  },
  weekRow: {
    flexDirection: 'row',
    gap: 2,
  },
  emptyCell: {
    flex: 1,
    minHeight: 54,
  },
  badge: {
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
  footer: {
    marginTop: 10,
    paddingTop: 10,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  hintText: {
    fontSize: 12,
    color: colors.ink3,
    textAlign: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionInfo: {
    flex: 1,
    minWidth: 0,
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.ink,
  },
  actionSub: {
    fontSize: 12,
    color: colors.ink3,
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  overrideBtn: {
    minHeight: 30,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overrideBtnRest: {
    backgroundColor: BADGE_REST_BG,
  },
  overrideBtnWork: {
    backgroundColor: BADGE_WORK_BG,
  },
  overrideBtnText: {
    fontSize: 12,
    fontWeight: '500',
  },
  resetBtn: {
    minHeight: 30,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
  },
  btnPressed: {
    opacity: 0.75,
  },
});
