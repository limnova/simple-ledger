import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import dayjs from 'dayjs';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DonutChart, type DonutSlice } from '../components/charts/DonutChart';
import { LineChart } from '../components/charts/LineChart';
import { YearBarChart } from '../components/charts/YearBarChart';
import { CatIcon } from '../components/icons/CatIcon';
import { EmptyArt } from '../components/icons/EmptyArt';
import { AppPressable } from '../components/ui/AppPressable';
import { Card } from '../components/ui/Card';
import { CircleButton } from '../components/ui/CircleButton';
import { AmountMask, MoneyText } from '../components/ui/MoneyText';
import { NumText } from '../components/ui/NumText';
import { PaperBg } from '../components/ui/PaperBg';
import type { MainTabParamList } from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore, type ReportMode } from '../store/useUiStore';
import { colors, layout, motion, radius, shadows } from '../theme/tokens';
import type { RecordType } from '../types/ledger';
import { fmtMoney } from '../utils/format';
import {
  addDaysStr,
  catOf,
  currentMonth,
  daysInMonth,
  monthLabel,
  monthRecords,
  rangeRecords,
  rankByCat,
  sumByType,
  todayStr,
} from '../utils/ledger';

type ReportsNavProp = BottomTabNavigationProp<MainTabParamList, 'Reports'>;

const MODES: Array<{ key: ReportMode; label: string }> = [
  { key: 'week', label: '周报' },
  { key: 'month', label: '月报' },
  { key: 'year', label: '年报' },
];

export function ReportsScreen() {
  const navigation = useNavigation<ReportsNavProp>();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  const records = useLedgerStore(s => s.records);
  const privacy = useLedgerStore(s => s.privacy);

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
  const [segWidth, setSegWidth] = useState(0);

  const modeIndex = MODES.findIndex(m => m.key === mode);
  const thumbX = useSharedValue(0);

  useEffect(() => {
    if (segWidth <= 0) {
      return;
    }
    const tabW = (segWidth - 8) / 3;
    const target = modeIndex * tabW;
    thumbX.value = reducedMotion
      ? target
      : withTiming(target, {
          duration: motion.dur2,
          easing: Easing.bezier(0.32, 0.72, 0.28, 1),
        });
  }, [modeIndex, reducedMotion, segWidth, thumbX]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
  }));

  const handleSegLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - segWidth) > 1) {
      setSegWidth(w);
    }
  };

  const today = todayStr();
  const curMo = currentMonth();
  const curYear = new Date().getFullYear();

  const shiftPeriod = (delta: number) => {
    if (mode === 'week') {
      const next = addDaysStr(weekStart, delta * 7);
      if (next > today) {
        showToast('还没到这一周哦');
        return;
      }
      setReportWeekStart(next);
    } else if (mode === 'month') {
      let { y, m } = month;
      m += delta;
      if (m < 1) {
        m = 12;
        y -= 1;
      } else if (m > 12) {
        m = 1;
        y += 1;
      }
      if (y > curMo.y || (y === curMo.y && m > curMo.m)) {
        showToast('还没到这个月哦');
        return;
      }
      setReportMonth({ y, m });
    } else {
      if (year + delta > curYear) {
        showToast('还没到这一年哦');
        return;
      }
      setReportYear(year + delta);
    }
    setSelectedCat(null);
  };

  const reportData = useMemo(() => {
    let start: string;
    let end: string;
    let periodLabel: string;

    if (mode === 'week') {
      start = weekStart;
      end = addDaysStr(weekStart, 6);
      const s = dayjs(start);
      const e = dayjs(end);
      periodLabel = `${s.format('YYYY.MM.DD')}~${e.format('MM.DD')}`;
    } else if (mode === 'month') {
      const dim = daysInMonth(month);
      const mPad = String(month.m).padStart(2, '0');
      start = `${month.y}-${mPad}-01`;
      end = `${month.y}-${mPad}-${String(dim).padStart(2, '0')}`;
      periodLabel = monthLabel(month);
    } else {
      start = `${year}-01-01`;
      end = `${year}-12-31`;
      periodLabel = `${year}年`;
    }

    const recs = rangeRecords(records, start, end);
    const typed = recs.filter(r => r.type === type);
    const total = typed.reduce((acc, r) => acc + r.amount, 0);
    const balance = sumByType(recs, 'income') - sumByType(recs, 'expense');

    // 上一期对比
    let prevRecs;
    if (mode === 'week') {
      prevRecs = rangeRecords(
        records,
        addDaysStr(weekStart, -7),
        addDaysStr(weekStart, -1),
      );
    } else if (mode === 'month') {
      const pm =
        month.m === 1 ? { y: month.y - 1, m: 12 } : { y: month.y, m: month.m - 1 };
      prevRecs = monthRecords(records, pm);
    } else {
      const py = String(year - 1);
      prevRecs = records.filter(r => r.date.startsWith(py));
    }
    const prevTotal = sumByType(prevRecs, type);
    const delta = total - prevTotal;

    // 均摊除数
    let divisor: number;
    let avgWord: string;
    if (mode === 'week') {
      divisor =
        today >= start && today <= end
          ? dayjs(today).diff(dayjs(start), 'day') + 1
          : 7;
      avgWord = '日均';
    } else if (mode === 'month') {
      const isCur = month.y === curMo.y && month.m === curMo.m;
      divisor = isCur ? new Date().getDate() : daysInMonth(month);
      avgWord = '日均';
    } else {
      divisor = year === curYear ? new Date().getMonth() + 1 : 12;
      avgWord = '月均';
    }
    divisor = Math.max(divisor, 1);

    // 趋势数据
    let trendValues: number[] = [];
    let trendLabels: string[] = [];
    let trendInitIdx = 0;
    let monthlyValues: number[] = [];

    if (mode === 'year') {
      monthlyValues = Array.from({ length: 12 }, () => 0);
      typed.forEach(r => {
        const mi = Number(r.date.slice(5, 7)) - 1;
        if (mi >= 0 && mi < 12) {
          monthlyValues[mi] += r.amount;
        }
      });
    } else {
      const s = dayjs(start);
      const e = dayjs(end);
      const days = e.diff(s, 'day') + 1;
      trendValues = Array.from({ length: days }, () => 0);
      typed.forEach(r => {
        const idx = dayjs(r.date).diff(s, 'day');
        if (idx >= 0 && idx < days) {
          trendValues[idx] += r.amount;
        }
      });
      trendLabels = trendValues.map((_, i) => s.add(i, 'day').format('MM.DD'));
      trendInitIdx = trendValues.indexOf(Math.max(...trendValues));
      if (today >= start && today <= end) {
        trendInitIdx = dayjs(today).diff(s, 'day');
      }
    }

    // 分类占比
    const ranked = rankByCat(typed);
    const donutSlices: DonutSlice[] = [];
    if (ranked.length > 6) {
      ranked.slice(0, 5).forEach(([key, val]) => {
        const c = catOf(type, key);
        donutSlices.push({ key, name: c.name, color: c.color, value: val });
      });
      const restVal = ranked.slice(5).reduce((acc, [, v]) => acc + v, 0);
      donutSlices.push({
        key: '__rest',
        name: '其他',
        color: '#8a8794',
        value: restVal,
        isRest: true,
      });
    } else {
      ranked.forEach(([key, val]) => {
        const c = catOf(type, key);
        donutSlices.push({ key, name: c.name, color: c.color, value: val });
      });
    }

    const rankRows = ranked.map(([key, val]) => ({
      cat: catOf(type, key),
      val,
      pct: total > 0 ? (val / total) * 100 : 0,
    }));

    return {
      start,
      end,
      periodLabel,
      total,
      avg: Math.round(total / divisor),
      avgFloat: total / divisor,
      delta,
      balance,
      avgWord,
      count: typed.length,
      trendValues,
      trendLabels,
      trendInitIdx,
      monthlyValues,
      donutSlices,
      rankRows,
    };
  }, [curMo.m, curMo.y, curYear, mode, month, records, today, type, weekStart, year]);

  const periodWord = mode === 'week' ? '本周' : mode === 'month' ? '本月' : '本年';
  const typeWord = type === 'expense' ? '支出' : '收入';
  const cmpWord = mode === 'week' ? '上周' : mode === 'month' ? '上月' : '上年';
  const trendColor = type === 'expense' ? colors.expense : colors.income;

  const isDeltaGood =
    type === 'expense' ? reportData.delta <= 0 : reportData.delta >= 0;
  const deltaColor =
    reportData.delta === 0
      ? colors.ink
      : isDeltaGood
        ? colors.ok
        : colors.danger;
  const deltaSign =
    reportData.delta > 0 ? '+' : reportData.delta < 0 ? '-' : '';

  const handleDrillCategory = (catKey: string) => {
    let targetMo = curMo;
    if (mode === 'month') {
      targetMo = month;
    } else if (mode === 'week') {
      const endD = dayjs(reportData.end);
      targetMo = { y: endD.year(), m: endD.month() + 1 };
    } else {
      targetMo = {
        y: year,
        m: year === curYear ? curMo.m : 12,
      };
    }
    drillToRecords(type, catKey, targetMo);
    navigation.navigate('Records');
  };

  return (
    <PaperBg style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: layout.tabbarHeight + insets.bottom + 32,
        }}>
        {/* 页头 */}
        <View style={[styles.pageHead, { paddingTop: insets.top + 12 }]}>
          <Text style={styles.pageTitle}>收支报表</Text>
        </View>

        {/* 周报 / 月报 / 年报 胶囊分段器 */}
        <View
          style={[styles.segContainer, shadows.card]}
          onLayout={handleSegLayout}>
          {segWidth > 0 ? (
            <Animated.View
              style={[
                styles.segThumbWrap,
                { width: (segWidth - 8) / 3 },
                thumbStyle,
              ]}>
              <LinearGradient
                colors={[colors.peach2, colors.coral]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.segThumb}
              />
            </Animated.View>
          ) : null}

          {MODES.map(m => {
            const active = mode === m.key;
            return (
              <Pressable
                key={m.key}
                onPress={() => {
                  setReportMode(m.key);
                  setSelectedCat(null);
                }}
                style={styles.segTab}>
                <Text style={[styles.segText, active && styles.segTextActive]}>
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* 期间切换 + 支出/收入胶囊 */}
        <View style={styles.rptBar}>
          <View style={styles.periodWrap}>
            <CircleButton
              icon="chevron-left"
              variant="card"
              accessibilityLabel="上一期"
              onPress={() => shiftPeriod(-1)}
            />
            <NumText style={styles.periodLabel} numberOfLines={1}>
              {reportData.periodLabel}
            </NumText>
            <CircleButton
              icon="chevron-right"
              variant="card"
              accessibilityLabel="下一期"
              onPress={() => shiftPeriod(1)}
            />
          </View>

          <View style={[styles.typePill, shadows.card]}>
            {(['expense', 'income'] as RecordType[]).map(t => {
              const active = type === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => {
                    setReportType(t);
                    setSelectedCat(null);
                  }}
                  style={[styles.typePillBtn, active && styles.typePillBtnActive]}>
                  <Text
                    style={[
                      styles.typePillText,
                      active && styles.typePillTextActive,
                    ]}>
                    {t === 'expense' ? '支出' : '收入'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 虚线四格统计卡 */}
        <Card style={styles.statGridCard}>
          <View style={styles.statRow}>
            <View style={[styles.statCell, styles.statCellLeft, styles.statCellTop]}>
              <View style={styles.statLabelRow}>
                <View style={styles.statBar} />
                <Text style={styles.statLabel}>
                  {periodWord}
                  {typeWord}（元）
                </Text>
              </View>
              <MoneyText
                cents={reportData.total}
                style={styles.statValue}
                maskColor={colors.ink}
                maskMinHeight={28}
              />
            </View>

            <View style={[styles.statCell, styles.statCellRight, styles.statCellTop]}>
              <View style={styles.statLabelRow}>
                <View style={styles.statBar} />
                <Text style={styles.statLabel}>
                  {reportData.avgWord}
                  {typeWord}（元）
                </Text>
              </View>
              <MoneyText
                cents={reportData.avg}
                style={styles.statValue}
                maskColor={colors.ink}
                maskMinHeight={28}
              />
            </View>
          </View>

          <View style={styles.statRow}>
            <View style={[styles.statCell, styles.statCellLeft]}>
              <View style={styles.statLabelRow}>
                <View style={styles.statBar} />
                <Text style={styles.statLabel}>
                  比{cmpWord}
                  {typeWord}（元）
                </Text>
              </View>
              {privacy ? (
                <AmountMask color={colors.ink} minHeight={28} />
              ) : (
                <NumText style={[styles.statValue, { color: deltaColor }]}>
                  {deltaSign}
                  {fmtMoney(Math.abs(reportData.delta))}
                </NumText>
              )}
            </View>

            <View style={[styles.statCell, styles.statCellRight]}>
              <View style={styles.statLabelRow}>
                <View style={styles.statBar} />
                <Text style={styles.statLabel}>收支结余（元）</Text>
              </View>
              <MoneyText
                cents={reportData.balance}
                style={[
                  styles.statValue,
                  !privacy && reportData.balance < 0 && { color: colors.danger },
                ]}
                maskColor={colors.ink}
                maskMinHeight={28}
              />
            </View>
          </View>
        </Card>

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
            <View style={styles.trendEmpty}>
              <EmptyArt size={96} />
              <Text style={styles.trendEmptyText}>暂无记录~</Text>
            </View>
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

        {/* 分类占比卡片 */}
        <Card style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>分类占比</Text>
            <Text style={styles.cardSub}>点击分类可到流水筛选</Text>
          </View>

          {reportData.rankRows.length === 0 ? (
            <Text style={styles.rankEmpty}>
              这个{mode === 'week' ? '周' : mode === 'month' ? '月' : '年'}还没有
              {typeWord}记录
            </Text>
          ) : (
            <>
              <DonutChart
                slices={reportData.donutSlices}
                total={reportData.total}
                count={reportData.count}
                totalLabel={type === 'expense' ? '总支出' : '总收入'}
                selectedKey={selectedCat}
                onSelectKey={setSelectedCat}
              />

              <View style={styles.rankList}>
                {reportData.rankRows.map(item => {
                  const isSel = selectedCat === item.cat.key;
                  return (
                    <AppPressable
                      key={item.cat.key}
                      onPress={() => handleDrillCategory(item.cat.key)}
                      style={[styles.rankItem, isSel && styles.rankItemSel]}
                      pressedStyle={!isSel ? styles.rankItemPressed : undefined}>
                      <CatIcon
                        name={item.cat.icon}
                        color={item.cat.color}
                        fill={item.cat.fill}
                        size={32}
                      />
                      <View style={styles.rankMain}>
                        <View style={styles.rankTop}>
                          <Text style={styles.rankName}>{item.cat.name}</Text>
                          <MoneyText
                            cents={item.val}
                            prefix="¥"
                            style={styles.rankAmt}
                            maskColor={colors.ink}
                            maskDotSize={4}
                          />
                        </View>
                        <View style={styles.rankBarTrack}>
                          <View
                            style={[
                              styles.rankBarFill,
                              {
                                width: `${item.pct}%`,
                                backgroundColor: item.cat.color,
                              },
                            ]}
                          />
                        </View>
                      </View>
                      <NumText style={styles.rankPct}>
                        {item.pct.toFixed(1)}%
                      </NumText>
                    </AppPressable>
                  );
                })}
              </View>
            </>
          )}
        </Card>
      </ScrollView>
    </PaperBg>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  pageHead: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  pageTitle: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
    lineHeight: 25,
  },
  segContainer: {
    marginHorizontal: 16,
    marginTop: 4,
    height: 48,
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    flexDirection: 'row',
    position: 'relative',
  },
  segThumbWrap: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: radius.pill,
    overflow: 'hidden',
    shadowColor: '#e2653a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.34,
    shadowRadius: 12,
    elevation: 4,
  },
  segThumb: {
    flex: 1,
    borderRadius: radius.pill,
  },
  segTab: {
    flex: 1,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  segTextActive: {
    color: '#ffffff',
  },
  rptBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
  },
  periodWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  periodLabel: {
    fontSize: 14,
    color: colors.ink,
    flexShrink: 1,
  },
  typePill: {
    flexDirection: 'row',
    height: layout.segHeight,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    padding: 4,
  },
  typePillBtn: {
    height: 28,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typePillBtnActive: {
    backgroundColor: colors.coral,
  },
  typePillText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  typePillTextActive: {
    color: '#ffffff',
  },
  statGridCard: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  statRow: {
    flexDirection: 'row',
  },
  statCell: {
    flex: 1,
    paddingVertical: 12,
    gap: 4,
  },
  statCellLeft: {
    borderRightWidth: 1,
    borderStyle: 'dashed',
    borderRightColor: colors.line2,
    paddingRight: 16,
  },
  statCellRight: {
    paddingLeft: 16,
  },
  statCellTop: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderBottomColor: colors.line2,
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statBar: {
    width: 3,
    height: 12,
    borderRadius: 2,
    backgroundColor: colors.coral,
  },
  statLabel: {
    fontSize: 12,
    color: colors.ink2,
  },
  statValue: {
    fontSize: 24,
    lineHeight: 28,
    color: colors.ink,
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
  trendEmpty: {
    height: 184,
    marginTop: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  trendEmptyText: {
    fontSize: 12,
    color: colors.ink3,
  },
  rankEmpty: {
    paddingTop: 20,
    paddingBottom: 8,
    textAlign: 'center',
    fontSize: 12,
    color: colors.ink3,
  },
  rankList: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  rankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: -12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.ctrl,
  },
  rankItemSel: {
    backgroundColor: colors.peachBg,
  },
  rankItemPressed: {
    backgroundColor: colors.fillSoft,
  },
  rankMain: {
    flex: 1,
    minWidth: 0,
  },
  rankTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  rankName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  rankAmt: {
    fontSize: 14,
    color: colors.ink,
  },
  rankBarTrack: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
    marginTop: 4,
    overflow: 'hidden',
  },
  rankBarFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  rankPct: {
    width: 48,
    textAlign: 'right',
    fontSize: 12,
    color: colors.ink3,
    fontFamily: 'BarlowSemiCondensed-Regular',
  },
});
