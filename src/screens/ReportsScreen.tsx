import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LineChart } from '../components/charts/LineChart';
import { YearBarChart } from '../components/charts/YearBarChart';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { MoneyText } from '../components/ui/MoneyText';
import { PaperBg } from '../components/ui/PaperBg';
import type { MainTabParamList } from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore, type ReportMode } from '../store/useUiStore';
import { colors, layout } from '../theme/tokens';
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
  const showToast = useUiStore(s => s.showToast);

  const [selectedCat, setSelectedCat] = useState<string | null>(null);

  const { reportData, periodWord, typeWord, cmpWord, today, curMo, curYear } =
    useReportData({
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
    drillToRecords(type, catKey, targetMo);
    navigation.navigate('Records');
  };

  const trendColor = type === 'expense' ? colors.expense : colors.income;
  const modeUnit = mode === 'week' ? '周' : mode === 'month' ? '月' : '年';

  return (
    <PaperBg style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: layout.tabbarHeight + insets.bottom + 32,
        }}>
        <ReportFilterBar
          mode={mode}
          type={type}
          periodLabel={reportData.periodLabel}
          onChangeMode={handleChangeMode}
          onChangeType={handleChangeType}
          onShiftPeriod={handleShiftPeriod}
        />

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
            <Text style={styles.cardTitle}>{periodWord}趋势</Text>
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

          {reportData.count === 0 ? (
            <EmptyState
              variant="chart"
              artSize={88}
              minHeight={184}
              title={`这${modeUnit}暂无${typeWord}趋势`}
              subtitle="有账单记录后将自动绘制走势图"
            />
          ) : mode === 'year' ? (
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
          mode={mode}
          type={type}
          typeWord={typeWord}
          total={reportData.total}
          count={reportData.count}
          donutSlices={reportData.donutSlices}
          rankRows={reportData.rankRows}
          selectedCat={selectedCat}
          onSelectCat={setSelectedCat}
          onDrillCategory={handleDrillCategory}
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
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  cardSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardSub: {
    fontSize: 12,
    color: colors.ink3,
  },
  cardSubNum: {
    fontSize: 12,
    color: colors.ink3,
  },
});
