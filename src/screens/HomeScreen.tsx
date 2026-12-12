import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LineChart } from '../components/charts/LineChart';
import { LedgerAvatar } from '../components/icons/LedgerAvatar';
import { AppPressable } from '../components/ui/AppPressable';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { NumText } from '../components/ui/NumText';
import { PaperBg } from '../components/ui/PaperBg';
import type {
  MainTabParamList,
  RootStackParamList,
} from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import {
  colors,
  layout,
  spacing,
  textStyles,
  typography,
} from '../theme/tokens';
import { fullTodaySubtitle, greetingText, mondayOfStr } from '../utils/ledger';
import { BudgetBanner } from './home/BudgetBanner';
import { CategoryRankCard } from './home/CategoryRankCard';
import { HomeHeroCard } from './home/HomeHeroCard';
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
  const privacy = useLedgerStore(s => s.privacy);
  const customCategories = useLedgerStore(s => s.customCategories);
  const togglePrivacy = useLedgerStore(s => s.togglePrivacy);

  const drillToRecords = useUiStore(s => s.drillToRecords);
  const setReportMode = useUiStore(s => s.setReportMode);
  const setReportMonth = useUiStore(s => s.setReportMonth);
  const setReportType = useUiStore(s => s.setReportType);
  const setReportWeekStart = useUiStore(s => s.setReportWeekStart);
  const setReportYear = useUiStore(s => s.setReportYear);
  const openRecordSheet = useUiStore(s => s.openRecordSheet);
  const showToast = useUiStore(s => s.showToast);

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

  const handleTogglePrivacy = () => {
    const next = !privacy;
    togglePrivacy();
    showToast(next ? '金额已隐藏' : '金额已显示');
  };

  return (
    <PaperBg style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + spacing.s3,
          paddingBottom: layout.tabbarHeight + insets.bottom + 32,
        }}
      >
        <View style={styles.heading}>
          <View style={styles.headingText}>
            <NumText style={styles.date}>{fullTodaySubtitle()}</NumText>
            <Text style={styles.greeting}>{greetingText()}</Text>
          </View>
          <AppPressable
            accessibilityRole="button"
            accessibilityLabel="进入我的"
            hitSlop={layout.hitSlop}
            pressedStyle={styles.avatarPressed}
            onPress={() => navigation.navigate('Me')}
          >
            <LedgerAvatar size={layout.circSize} />
          </AppPressable>
        </View>
        <HomeHeroCard
          balance={stats.bal}
          income={stats.inc}
          expense={stats.out}
          ratioPct={stats.ratioPct}
          privacy={privacy}
          onTogglePrivacy={handleTogglePrivacy}
        />

        <BudgetBanner
          totalBudget={totalBudget}
          remaining={remainBudget}
          dailyAvailable={dailyAvail}
          onPress={() => navigation.navigate('Budget')}
        />

        {/* 今天 / 本周 / 本年 三磁贴 */}
        <OverviewTrioTiles
          trio={stats.trio}
          onPressToday={() => {
            drillToRecords('all', null, curMo);
            navigation.navigate('Records');
          }}
          onPressWeek={() => {
            setReportMode('week');
            setReportWeekStart(mondayOfStr(today));
            navigation.navigate('Reports');
          }}
          onPressYear={() => {
            setReportMode('year');
            setReportYear(nowYear);
            navigation.navigate('Reports');
          }}
        />

        {stats.outCount + stats.inCount === 0 ? (
          <Card style={styles.sectionCard}>
            <EmptyState
              variant="ledger"
              title="本月还没有账单"
              subtitle="记账后可查看趋势和分类排行"
              actionLabel="记一笔"
              onAction={() => openRecordSheet()}
            />
          </Card>
        ) : (
          <>
            {stats.outCount > 0 && (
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
            )}

            {/* 本月分类支出 */}
            <CategoryRankCard
              type="expense"
              title="本月分类支出"
              count={stats.outCount}
              totalCents={stats.out}
              items={stats.outRank}
              emptyMinHeight={172}
              emptyTitle="本月还没有支出记录"
              emptySubtitle="记下第一笔日常开销，分类排行会自动汇总"
              emptyActionLabel="记一笔"
              onEmptyAction={() => openRecordSheet()}
              onPressItem={catKey => {
                drillToRecords('expense', catKey, curMo);
                navigation.navigate('Records');
              }}
              moreLabel="查看全部报表"
              onPressMore={() => {
                setReportMode('month');
                setReportMonth(curMo);
                setReportType('expense');
                navigation.navigate('Reports');
              }}
            />

            {/* 本月分类收入 */}
            <CategoryRankCard
              type="income"
              title="本月分类收入"
              count={stats.inCount}
              totalCents={stats.inc}
              items={stats.inRank}
              emptyMinHeight={164}
              emptyTitle="本月还没有收入记录"
              emptySubtitle="工资、奖金或兼职入账后会汇总在这里"
              onPressItem={catKey => {
                drillToRecords('income', catKey, curMo);
                navigation.navigate('Records');
              }}
            />
          </>
        )}
      </ScrollView>
    </PaperBg>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  heading: {
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  headingText: { flex: 1 },
  avatarPressed: { opacity: 0.8 },
  date: {
    fontSize: typography.numeral.sm,
    lineHeight: 20,
    fontFamily: typography.numFamily.medium,
    color: colors.ink2,
  },
  greeting: textStyles.pageTitle,
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  cardTitle: textStyles.cardTitle,
});
