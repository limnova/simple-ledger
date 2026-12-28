import React, { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LedgerAvatar } from '../components/icons/LedgerAvatar';
import { MoneyText } from '../components/ui/MoneyText';
import { NumText } from '../components/ui/NumText';
import { PaperBg } from '../components/ui/PaperBg';
import { useTodayKey } from '../hooks/useTodayKey';
import type {
  MainTabParamList,
  RootStackParamList,
} from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, layout, radius, shadows, textStyles } from '../theme/tokens';
import { exportRecordsCsv } from '../utils/exportData';
import { ActivityHeatmapCard } from './me/ActivityHeatmapCard';
import { LedgerMenu } from './me/LedgerMenu';
import { useMeStats } from './me/useMeStats';

type MeNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Me'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function MeScreen() {
  const navigation = useNavigation<MeNavProp>();
  const insets = useSafeAreaInsets();
  const { today } = useTodayKey();

  const records = useLedgerStore(s => s.records);
  const drillToRecords = useUiStore(s => s.drillToRecords);
  const showToast = useUiStore(s => s.showToast);

  const {
    daysCount,
    monthsCount,
    totalOut,
    hasHeatmapActivity,
    heatmapCols,
  } = useMeStats(records, today);

  const handleSelectHeatDay = useCallback(
    (date: string) => {
      drillToRecords(
        'all',
        null,
        { y: Number(date.slice(0, 4)), m: Number(date.slice(5, 7)) },
        { start: date, end: date, label: date },
      );
      navigation.navigate('Records');
    },
    [drillToRecords, navigation],
  );

  const handleOpenBudget = useCallback(
    () => navigation.navigate('Budget'),
    [navigation],
  );

  const handleOpenRecurring = useCallback(
    () => navigation.navigate('Recurring'),
    [navigation],
  );

  const handleExportCSV = useCallback(async () => {
    const { records: latestRecords, customCategories } =
      useLedgerStore.getState();
    if (latestRecords.length === 0) {
      showToast('暂无账单可导出');
      return;
    }

    try {
      await exportRecordsCsv(latestRecords, customCategories, today);
      showToast(`已导出 ${latestRecords.length} 笔账单`);
    } catch {
      showToast('导出失败，请稍后重试');
    }
  }, [showToast, today]);

  const contentContainerStyle = useMemo(
    () => ({
      paddingTop: insets.top + 16,
      paddingBottom: layout.tabbarHeight + insets.bottom + 32,
    }),
    [insets.bottom, insets.top],
  );

  return (
    <PaperBg style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={contentContainerStyle}>
        <View style={styles.meHead}>
          <LedgerAvatar size={layout.avatarSize} />
          <View style={styles.headingText}>
            <Text style={styles.meName}>我的账本</Text>
            <Text style={styles.meSub}>
              {daysCount ? (
                <>
                  已记账 <NumText style={styles.days}>{daysCount}</NumText> 天
                </>
              ) : (
                '账单保存在本机'
              )}
            </Text>
          </View>
        </View>

        {records.length > 0 ? (
          <>
            <View style={[styles.meStats, shadows.card]}>
              <View style={styles.statItem}>
                <NumText style={styles.statVal}>{records.length}</NumText>
                <Text style={styles.statLabel}>累计笔数</Text>
              </View>
              <View style={[styles.statItem, styles.statBorder]}>
                <NumText style={styles.statVal}>{monthsCount}</NumText>
                <Text style={styles.statLabel}>记账月份</Text>
              </View>
              <View style={[styles.statItem, styles.statBorder]}>
                <MoneyText
                  cents={totalOut}
                  short
                  prefix="¥"
                  style={[styles.statVal, styles.expense]}
                  maskColor={colors.expense}
                  maskMinHeight={28}
                />
                <Text style={styles.statLabel}>累计支出</Text>
              </View>
            </View>

            {hasHeatmapActivity ? (
              <ActivityHeatmapCard
                today={today}
                heatmapCols={heatmapCols}
                onSelectDay={handleSelectHeatDay}
              />
            ) : null}
          </>
        ) : null}

        <LedgerMenu
          onBudget={handleOpenBudget}
          onRecurring={handleOpenRecurring}
          onExport={handleExportCSV}
        />
        <Text style={styles.footCaption}>更换设备前，请先备份账本</Text>
      </ScrollView>
    </PaperBg>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  meHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  meName: textStyles.pageTitle,
  days: { fontSize: 14, color: colors.coralDeep },
  expense: { color: colors.expense },
  meSub: { ...textStyles.label, fontWeight: '400', marginTop: 4 },
  meStats: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    paddingVertical: 16,
  },
  statItem: {
    flex: 1,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statBorder: {
    borderLeftWidth: 1,
    borderLeftColor: colors.line,
  },
  statVal: {
    fontSize: 24,
    lineHeight: 28,
    color: colors.ink,
  },
  statLabel: { ...textStyles.label, fontWeight: '400', marginTop: 4 },
  headingText: { flex: 1 },
  footCaption: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.ink3,
    marginTop: 16,
    marginBottom: 8,
    letterSpacing: 1,
  },
});
