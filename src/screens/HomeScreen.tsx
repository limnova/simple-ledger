import React, { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import dayjs from 'dayjs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LineChart } from '../components/charts/LineChart';
import { LedgerAvatar } from '../components/icons/LedgerAvatar';
import { AppPressable } from '../components/ui/AppPressable';
import { Card } from '../components/ui/Card';
import { LedgerHeading } from '../components/ui/LedgerHeading';
import { PaperBg } from '../components/ui/PaperBg';
import type {
  MainTabParamList,
  RootStackParamList,
} from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, iconSize, layout, spacing, textStyles } from '../theme/tokens';
import { fullTodaySubtitle, greetingText, mondayOfStr } from '../utils/ledger';
import { BudgetBanner } from './home/BudgetBanner';
import { CategoryRankCard } from './home/CategoryRankCard';
import { HomeHeroCard } from './home/HomeHeroCard';
import { MonthActivity } from './home/MonthActivity';
import { OverviewTrioTiles } from './home/OverviewTrioTiles';
import { useHomeStats } from './home/useHomeStats';

type HomeNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function HomeScreen() {
  const navigation = useNavigation<HomeNavProp>();
  const insets = useSafeAreaInsets();

  const records = useLedgerStore(s => s.records);
  const budgets = useLedgerStore(s => s.budgets);
  const customCategories = useLedgerStore(s => s.customCategories);

  const drillToRecords = useUiStore(s => s.drillToRecords);
  const setReportMode = useUiStore(s => s.setReportMode);
  const setReportMonth = useUiStore(s => s.setReportMonth);
  const setReportType = useUiStore(s => s.setReportType);
  const setReportWeekStart = useUiStore(s => s.setReportWeekStart);
  const setReportYear = useUiStore(s => s.setReportYear);

  const stats = useHomeStats(records, budgets, customCategories);
  const {
    curMo,
    today,
    nowYear,
    todayDayOfMonth,
    totalBudget,
    remainBudget,
    dailyAvail,
  } = stats;

  const dateSubtitle = useMemo(
    () => fullTodaySubtitle(dayjs(today).toDate()),
    [today],
  );

  const handleOpenMe = useCallback(
    () => navigation.navigate('Me'),
    [navigation],
  );

  const handleOpenBudget = useCallback(
    () => navigation.navigate('Budget'),
    [navigation],
  );

  const handlePressToday = useCallback(() => {
    drillToRecords('all', null, curMo, {
      start: today,
      end: today,
      label: today,
    });
    navigation.navigate('Records');
  }, [curMo, drillToRecords, navigation, today]);

  const handlePressWeek = useCallback(() => {
    setReportType('expense');
    setReportMode('week');
    setReportWeekStart(mondayOfStr(today));
    navigation.navigate('Reports');
  }, [navigation, setReportMode, setReportType, setReportWeekStart, today]);

  const handlePressYear = useCallback(() => {
    setReportType('expense');
    setReportMode('year');
    setReportYear(nowYear);
    navigation.navigate('Reports');
  }, [navigation, nowYear, setReportMode, setReportType, setReportYear]);

  const handleViewAll = useCallback(() => {
    drillToRecords('all', null, curMo);
    navigation.navigate('Records');
  }, [curMo, drillToRecords, navigation]);

  const handlePressExpenseCat = useCallback(
    (catKey: string) => {
      drillToRecords('expense', catKey, curMo);
      navigation.navigate('Records');
    },
    [curMo, drillToRecords, navigation],
  );

  const handlePressIncomeCat = useCallback(
    (catKey: string) => {
      drillToRecords('income', catKey, curMo);
      navigation.navigate('Records');
    },
    [curMo, drillToRecords, navigation],
  );

  const handlePressMoreReport = useCallback(() => {
    setReportMode('month');
    setReportMonth(curMo);
    setReportType('expense');
    navigation.navigate('Reports');
  }, [curMo, navigation, setReportMode, setReportMonth, setReportType]);

  const avatarLeading = useMemo(
    () => (
      <AppPressable
        accessibilityRole="button"
        accessibilityLabel="进入我的"
        pressedStyle={styles.avatarPressed}
        onPress={handleOpenMe}>
        <LedgerAvatar size={iconSize.ic5} />
      </AppPressable>
    ),
    [handleOpenMe],
  );

  const contentContainerStyle = useMemo(
    () => ({
      paddingTop: insets.top + spacing.s3,
      paddingBottom: layout.tabbarHeight + insets.bottom + 32,
    }),
    [insets.bottom, insets.top],
  );

  return (
    <PaperBg style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={contentContainerStyle}>
        <LedgerHeading
          title={greetingText()}
          dateLabel={dateSubtitle}
          leading={avatarLeading}
        />
        <HomeHeroCard
          month={curMo.m}
          balance={stats.bal}
          income={stats.inc}
          expense={stats.out}
          ratioPct={stats.ratioPct}
        />

        <BudgetBanner
          totalBudget={totalBudget}
          remaining={remainBudget}
          dailyAvailable={dailyAvail}
          onPress={handleOpenBudget}
        />

        {records.length > 0 ? (
          <OverviewTrioTiles
            trio={stats.trio}
            onPressToday={handlePressToday}
            onPressWeek={handlePressWeek}
            onPressYear={handlePressYear}
          />
        ) : null}

        <MonthActivity recent={stats.recent} onViewAll={handleViewAll} />

        {stats.outCount > 0 ? (
          <Card style={styles.sectionCard}>
            <Text style={styles.cardTitle}>本月支出趋势</Text>
            <LineChart
              values={stats.daily}
              labels={stats.dailyLabels}
              color={colors.expense}
              word="支出"
              initialIndex={Math.max(0, todayDayOfMonth - 1)}
              avg={stats.dailyAvg}
              idPrefix="home-line"
            />
          </Card>
        ) : null}

        <CategoryRankCard
          type="expense"
          title="本月分类支出"
          count={stats.outCount}
          totalCents={stats.out}
          items={stats.outRank}
          onPressItem={handlePressExpenseCat}
          moreLabel="查看全部报表"
          onPressMore={handlePressMoreReport}
        />

        <CategoryRankCard
          type="income"
          title="本月分类收入"
          count={stats.inCount}
          totalCents={stats.inc}
          items={stats.inRank}
          onPressItem={handlePressIncomeCat}
        />
      </ScrollView>
    </PaperBg>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  avatarPressed: { opacity: 0.8 },
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  cardTitle: textStyles.cardTitle,
});
