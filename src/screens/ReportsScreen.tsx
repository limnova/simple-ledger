import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LedgerHeading } from '../components/ui/LedgerHeading';
import { mondayOfStr } from '../utils/ledger';
import { LineChart } from '../components/charts/LineChart';
import { YearBarChart } from '../components/charts/YearBarChart';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { MoneyText } from '../components/ui/MoneyText';
import { PaperBg } from '../components/ui/PaperBg';
import type { MainTabParamList } from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore, type ReportMode } from '../store/useUiStore';
import { categories, colors, layout, textStyles } from '../theme/tokens';
import type { RecordType } from '../types/ledger';
import { ReportCategoryCard } from './reports/ReportCategoryCard';
import { ReportFilterBar } from './reports/ReportFilterBar';
import { ReportStatGrid } from './reports/ReportStatGrid';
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
  const privacy = useLedgerStore(s => s.privacy);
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
  const openRecordSheet = useUiStore(state => state.openRecordSheet);
  const showToast = useUiStore(s => s.showToast);

  const [selectedCat, setSelectedCat] = useState<string | null>(null);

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

  const handleChangeMode = (nextMode: ReportMode) => {
    setReportMode(nextMode);
    setSelectedCat(null);
  };

  const handleChangeType = (nextType: RecordType) => {
    setReportType(nextType);
    setSelectedCat(null);
  };

  const handleShiftPeriod = (delta: number) => {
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
    setSelectedCat(null);
  };

  const handleDrillCategory = (catKey: string) => {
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
  };

  const trendColor = type === 'expense' ? colors.expense : colors.income;

  return (
    <PaperBg style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: layout.tabbarHeight + insets.bottom + 32,
        }}
      >
        <LedgerHeading
          title="收支报表"
          actionLabel={
            isCurrent
              ? undefined
              : mode === 'week'
              ? '回到本周'
              : mode === 'month'
              ? '回到本月'
              : '回到本年'
          }
          onAction={() => {
            if (mode === 'week') setReportWeekStart(mondayOfStr(today));
            else if (mode === 'month') setReportMonth(curMo);
            else setReportYear(curYear);
            setSelectedCat(null);
          }}
        />
        <ReportFilterBar
          isCurrent={isCurrent}
          mode={mode}
          type={type}
          periodLabel={reportData.periodLabel}
          onChangeMode={handleChangeMode}
          onChangeType={handleChangeType}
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
              actionLabel={isCurrent ? '记一笔' + typeWord : undefined}
              onAction={
                isCurrent
                  ? () =>
                      openRecordSheet(null, false, {
                        type,
                        cat: categories[type][0].key,
                      })
                  : undefined
              }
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
              privacy={privacy}
            />

            {/* 趋势图卡片 */}
            <Card style={styles.sectionCard}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>
                  {periodWord}
                  {typeWord}趋势
                </Text>
                {mode === 'year' && reportData.total > 0 ? (
                  <View style={styles.cardSubRow}>
                    <Text style={styles.cardSub}>{reportData.avgWord} </Text>
                    <MoneyText
                      cents={reportData.avg}
                      short
                      prefix="¥"
                      style={styles.cardSubNum}
                      maskColor={colors.ink3}
                      maskDotSize={3.5}
                    />
                  </View>
                ) : null}
              </View>

              {mode === 'year' ? (
                <YearBarChart
                  monthlyValues={reportData.monthlyValues}
                  type={type}
                />
              ) : (
                <LineChart
                  values={reportData.trendValues}
                  labels={reportData.trendLabels}
                  color={trendColor}
                  word={typeWord}
                  initialIndex={reportData.trendInitIdx}
                  avg={reportData.avgFloat}
                  idPrefix={`rpt-${mode}-${type}`}
                />
              )}
            </Card>

            <ReportCategoryCard
              type={type}
              total={reportData.total}
              count={reportData.count}
              donutSlices={reportData.donutSlices}
              rankRows={reportData.rankRows}
              selectedCat={selectedCat}
              onSelectCat={setSelectedCat}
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
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: textStyles.cardTitle,
  cardSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardSub: {
    fontSize: 12,
    color: colors.ink3,
  },
  cardSubNum: {
    fontSize: 14,
    color: colors.ink2,
  },
});
