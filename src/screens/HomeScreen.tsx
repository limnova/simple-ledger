import React, { useRef } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LineChart } from '../components/charts/LineChart';
import { UiIcon } from '../components/icons/UiIcon';
import { AppPressable } from '../components/ui/AppPressable';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { MoneyText } from '../components/ui/MoneyText';
import { PaperBg } from '../components/ui/PaperBg';
import type { MainTabParamList, RootStackParamList } from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, layout } from '../theme/tokens';
import { triggerHaptic } from '../utils/haptics';
import { mondayOfStr } from '../utils/ledger';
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
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);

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
  const { curMo, today, nowYear, todayDayOfMonth, totalBudget, remainBudget, dailyAvail } =
    stats;

  const handleTogglePrivacy = () => {
    triggerHaptic('selection');
    const next = !privacy;
    togglePrivacy();
    showToast(next ? '金额已隐藏' : '金额已显示');
  };

  return (
    <PaperBg>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: layout.tabbarHeight + insets.bottom + 32,
        }}>
        {/* 英雄卡 */}
        <HomeHeroCard
          month={curMo.m}
          balance={stats.bal}
          income={stats.inc}
          expense={stats.out}
          ratioPct={stats.ratioPct}
          ratioLabel={stats.ratioLabel}
          privacy={privacy}
          onTogglePrivacy={handleTogglePrivacy}
        />

        {/* 预算横幅 */}
        <AppPressable
          onPress={() => {
            triggerHaptic('selection');
            navigation.navigate('Budget');
          }}
          className="flex-row items-center justify-between gap-s2 mx-s4 mt-s3 py-s3 px-s4 bg-peach-bg border border-[rgba(226,101,58,0.14)] rounded-ctrl"
          pressedClassName="bg-[#fbe4d2]">
          <View className="flex-1 min-w-0">
            {!totalBudget ? (
              <Text className="text-[14px] text-[#a84d22] leading-5">
                设置预算，让每一笔都心中有数
              </Text>
            ) : remainBudget < 0 ? (
              <View className="flex-row flex-wrap items-center">
                <Text className="text-[14px] text-[#a84d22] leading-5">本月预算已超 </Text>
                <MoneyText
                  cents={-remainBudget}
                  short
                  prefix="¥"
                  className="text-[14px] text-[#a84d22]"
                  maskColor="#a84d22"
                  maskDotSize={4}
                />
                <Text className="text-[14px] text-[#a84d22] leading-5">，注意控制节奏</Text>
              </View>
            ) : (
              <View className="flex-row flex-wrap items-center">
                <Text className="text-[14px] text-[#a84d22] leading-5">本月预算剩余 </Text>
                <MoneyText
                  cents={remainBudget}
                  short
                  prefix="¥"
                  className="text-[14px] text-[#a84d22]"
                  maskColor="#a84d22"
                  maskDotSize={4}
                />
                <Text className="text-[14px] text-[#a84d22] leading-5">，日均还可花 </Text>
                <MoneyText
                  cents={dailyAvail}
                  short
                  prefix="¥"
                  className="text-[14px] text-[#a84d22]"
                  maskColor="#a84d22"
                  maskDotSize={4}
                />
              </View>
            )}
          </View>
          <View className="flex-row items-center gap-[2px]">
            <Text className="text-[12px] font-semibold text-coral">
              {totalBudget ? '查看' : '去设置'}
            </Text>
            <UiIcon name="chevron-right" size={16} color={colors.coral} />
          </View>
        </AppPressable>

        {/* 今天 / 本周 / 本年 三磁贴 */}
        <OverviewTrioTiles
          trio={stats.trio}
          onPressToday={() => {
            triggerHaptic('selection');
            drillToRecords('all', null, curMo);
            navigation.navigate('Records');
          }}
          onPressWeek={() => {
            triggerHaptic('selection');
            setReportMode('week');
            setReportWeekStart(mondayOfStr(today));
            navigation.navigate('Reports');
          }}
          onPressYear={() => {
            triggerHaptic('selection');
            setReportMode('year');
            setReportYear(nowYear);
            navigation.navigate('Reports');
          }}
        />

        {/* 本月每日支出折线图 */}
        <Card className="mx-s4 mt-s3">
          <Text className="text-title font-semibold text-ink">本月每日支出</Text>
          {stats.outCount === 0 ? (
            <EmptyState
              variant="chart"
              artSize={86}
              minHeight={184}
              title="本月还没有支出"
              subtitle="记一笔后，这里会显示每日支出曲线"
            />
          ) : (
            <LineChart
              values={stats.daily}
              labels={stats.dailyLabels}
              color={colors.expense}
              word="支出"
              initialIndex={Math.max(0, todayDayOfMonth - 1)}
              avg={stats.dailyAvg}
              idPrefix="home-line"
            />
          )}
        </Card>

        {/* 本月分类支出 */}
        <CategoryRankCard
          type="expense"
          title="本月分类支出"
          count={stats.outCount}
          totalCents={stats.out}
          items={stats.outRank}
          emptyMinHeight={172}
          emptyTitle="本月还没有分类支出"
          emptySubtitle="记下第一笔支出，分类排行会自动汇总"
          emptyActionLabel="记一笔"
          onEmptyAction={() => openRecordSheet()}
          onPressItem={catKey => {
            triggerHaptic('selection');
            drillToRecords('expense', catKey, curMo);
            navigation.navigate('Records');
          }}
          moreLabel="查看全部报表"
          onPressMore={() => {
            triggerHaptic('selection');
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
          emptyTitle="本月还没有分类收入"
          emptySubtitle="工资、奖金或兼职入账后会汇总在这里"
          onPressItem={catKey => {
            triggerHaptic('selection');
            drillToRecords('income', catKey, curMo);
            navigation.navigate('Records');
          }}
        />
      </ScrollView>
    </PaperBg>
  );
}
