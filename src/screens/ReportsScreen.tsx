import React, { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { LedgerHeading } from '../components/ui/LedgerHeading';
import { PaperBg } from '../components/ui/PaperBg';
import type { MainTabParamList } from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { categories, colors, layout } from '../theme/tokens';
import { mondayOfStr } from '../utils/ledger';
import { ReportCategoryCard } from './reports/ReportCategoryCard';
import { ReportFilterBar } from './reports/ReportFilterBar';
import { ReportStatGrid } from './reports/ReportStatGrid';
import { ReportTrendCard } from './reports/ReportTrendCard';
import {
  getDrillTargetMonth,
  stepReportPeriod,
  useReportData,
} from './reports/useReportData';

type ReportsNavProp = BottomTabNavigationProp<MainTabParamList, 'Reports'>;

export function ReportsScreen() {
  const navigation = useNavigation<ReportsNavProp>();
  const insets = useSafeAreaInsets();

  const records = useLedgerStore(s => s.records);
  const customCategories = useLedgerStore(s => s.customCategories);

  const mode = useUiStore(s => s.reportMode);
  const type = useUiStore(s => s.reportType);
  const weekStart = useUiStore(s => s.reportWeekStart);
  const month = useUiStore(s => s.reportMonth);
  const year = useUiStore(s => s.reportYear);

  const setReportMode = useUiStore(s => s.setReportMode);
  const setReportType = useUiStore(s => s.setReportType);
  const setReportWeekStart = useUiStore(s => s.setReportWeekStart);
  const setReportMonth = useUiStore(s => s.setReportMonth);
  const setReportYear = useUiStore(s => s.setReportYear);
  const drillToRecords = useUiStore(s => s.drillToRecords);
  const openRecordSheet = useUiStore(s => s.openRecordSheet);
  const showToast = useUiStore(s => s.showToast);

  const {
    reportData,
    isCurrent,
    periodWord,
    typeWord,
    cmpWord,
    today,
    curMo,
    curYear,
  } = useReportData({
    records,
    mode,
    type,
    weekStart,
    month,
    year,
    customCategories,
  });

  const handleShiftPeriod = useCallback(
    (delta: number) => {
      const result = stepReportPeriod({
        mode,
        weekStart,
        month,
        year,
        delta,
        today,
        curMo,
        curYear,
      });
      if (!result.ok) {
        showToast(result.message);
        return;
      }
      if (result.kind === 'week') {
        setReportWeekStart(result.weekStart);
      } else if (result.kind === 'month') {
        setReportMonth(result.month);
      } else {
        setReportYear(result.year);
      }
    },
    [
      curMo,
      curYear,
      mode,
      month,
      setReportMonth,
      setReportWeekStart,
      setReportYear,
      showToast,
      today,
      weekStart,
      year,
    ],
  );

  const handleBackToCurrent = useCallback(() => {
    if (mode === 'week') {
      setReportWeekStart(mondayOfStr(today));
    } else if (mode === 'month') {
      setReportMonth(curMo);
    } else {
      setReportYear(curYear);
    }
  }, [
    curMo,
    curYear,
    mode,
    setReportMonth,
    setReportWeekStart,
    setReportYear,
    today,
  ]);

  const handleDrillCategory = useCallback(
    (catKey: string) => {
      const targetMo = getDrillTargetMonth({
        mode,
        month,
        year,
        periodEnd: reportData.end,
        curMo,
        curYear,
      });
      drillToRecords(
        type,
        catKey,
        targetMo,
        mode === 'month'
          ? undefined
          : {
              start: reportData.start,
              end: reportData.end,
              label: reportData.periodLabel,
            },
      );
      navigation.navigate('Records');
    },
    [
      curMo,
      curYear,
      drillToRecords,
      mode,
      month,
      navigation,
      reportData.end,
      reportData.periodLabel,
      reportData.start,
      type,
      year,
    ],
  );

  const handleQuickAdd = useCallback(() => {
    openRecordSheet(null, false, {
      type,
      cat: categories[type][0].key,
    });
  }, [openRecordSheet, type]);

  const contentContainerStyle = useMemo(
    () => ({
      paddingTop: insets.top + 12,
      paddingBottom: layout.tabbarHeight + insets.bottom + 32,
    }),
    [insets.bottom, insets.top],
  );

  const resetActionLabel = isCurrent
    ? undefined
    : mode === 'week'
      ? '回到本周'
      : mode === 'month'
        ? '回到本月'
        : '回到本年';

  return (
    <PaperBg style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={contentContainerStyle}>
        <LedgerHeading
          title="收支报表"
          actionLabel={resetActionLabel}
          onAction={handleBackToCurrent}
        />
        <ReportFilterBar
          isCurrent={isCurrent}
          mode={mode}
          type={type}
          periodLabel={reportData.periodLabel}
          onChangeMode={setReportMode}
          onChangeType={setReportType}
          onShiftPeriod={handleShiftPeriod}
        />

        {reportData.count === 0 ? (
          <Card style={styles.sectionCard}>
            <EmptyState
              variant="chart"
              artSize={88}
              minHeight={192}
              title={`${periodWord}还没有${typeWord}记录`}
              subtitle={
                isCurrent
                  ? '记账后可查看趋势和分类占比'
                  : '可切换收支类型或查看其他时间段'
              }
              actionLabel={isCurrent ? `记一笔${typeWord}` : undefined}
              onAction={isCurrent ? handleQuickAdd : undefined}
            />
          </Card>
        ) : (
          <>
            <ReportStatGrid
              periodWord={periodWord}
              typeWord={typeWord}
              cmpWord={cmpWord}
              avgWord={reportData.avgWord}
              type={type}
              total={reportData.total}
              avg={reportData.avg}
              delta={reportData.delta}
              balance={reportData.balance}
            />

            <ReportTrendCard
              mode={mode}
              type={type}
              periodWord={periodWord}
              typeWord={typeWord}
              avgWord={reportData.avgWord}
              total={reportData.total}
              avg={reportData.avg}
              avgFloat={reportData.avgFloat}
              trendValues={reportData.trendValues}
              trendLabels={reportData.trendLabels}
              trendInitIdx={reportData.trendInitIdx}
              monthlyValues={reportData.monthlyValues}
            />

            <ReportCategoryCard
              key={`${mode}-${type}-${reportData.start}`}
              type={type}
              total={reportData.total}
              count={reportData.count}
              donutSlices={reportData.donutSlices}
              rankRows={reportData.rankRows}
              onDrillCategory={handleDrillCategory}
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
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
});
