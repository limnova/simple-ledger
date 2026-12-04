import React, { useEffect, useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LineChart } from '../components/charts/LineChart';
import { CatIcon } from '../components/icons/CatIcon';
import { UiIcon } from '../components/icons/UiIcon';
import { AppPressable } from '../components/ui/AppPressable';
import { Card } from '../components/ui/Card';
import { CircleButton } from '../components/ui/CircleButton';
import { EmptyState } from '../components/ui/EmptyState';
import { MoneyText } from '../components/ui/MoneyText';
import { NumText } from '../components/ui/NumText';
import { PaperBg } from '../components/ui/PaperBg';
import type { MainTabParamList, RootStackParamList } from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, layout, radius, shadows } from '../theme/tokens';
import {
  addDaysStr,
  catOf,
  currentMonth,
  daysInMonth,
  mondayOfStr,
  monthRecords,
  rangeRecords,
  rankByCat,
  sumByType,
  todayStr,
} from '../utils/ledger';

type HomeNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const HERO_IMG = require('../assets/images/hero.jpg');

interface SparkBarsProps {
  values: number[];
}

function SparkBars({ values }: SparkBarsProps) {
  const max = Math.max(...values, 1);
  return (
    <View style={styles.sparkWrap}>
      {values.map((v, i) => {
        const isHot = i === values.length - 1 && v > 0;
        const pct = Math.max(10, Math.round((v / max) * 100));
        return (
          <View
            key={i}
            style={[
              styles.sparkBar,
              { height: `${pct}%` },
              isHot && styles.sparkBarHot,
            ]}
          />
        );
      })}
    </View>
  );
}

export function HomeScreen() {
  const navigation = useNavigation<HomeNavProp>();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  const records = useLedgerStore(s => s.records);
  const budgets = useLedgerStore(s => s.budgets);
  const privacy = useLedgerStore(s => s.privacy);
  const togglePrivacy = useLedgerStore(s => s.togglePrivacy);

  const drillToRecords = useUiStore(s => s.drillToRecords);
  const setReportMode = useUiStore(s => s.setReportMode);
  const setReportMonth = useUiStore(s => s.setReportMonth);
  const setReportType = useUiStore(s => s.setReportType);
  const setReportWeekStart = useUiStore(s => s.setReportWeekStart);
  const setReportYear = useUiStore(s => s.setReportYear);
  const openRecordSheet = useUiStore(s => s.openRecordSheet);
  const showToast = useUiStore(s => s.showToast);

  // 英雄卡轻微 Ken Burns 呼吸缩放
  const heroScale = useSharedValue(reducedMotion ? 1.06 : 1.14);
  useEffect(() => {
    if (reducedMotion) {
      heroScale.value = 1.06;
      return;
    }
    heroScale.value = withSequence(
      withTiming(1.06, { duration: 1100, easing: Easing.bezier(0.32, 0.72, 0.28, 1) }),
      withRepeat(withTiming(1.12, { duration: 18000, easing: Easing.inOut(Easing.ease) }), -1, true),
    );
  }, [heroScale, reducedMotion]);

  const heroImgStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heroScale.value }],
  }));

  const now = useMemo(() => new Date(), []);
  const today = todayStr();
  const curMo = useMemo(() => currentMonth(), []);
  const yearStr = String(now.getFullYear());

  const stats = useMemo(() => {
    const mRecs = monthRecords(records, curMo);
    const out = sumByType(mRecs, 'expense');
    const inc = sumByType(mRecs, 'income');
    const bal = inc - out;
    const ratioPct = inc > 0 ? Math.min(100, (out / inc) * 100) : 0;
    const ratioLabel = inc > 0 ? `支出占收入 ${Math.round((out / inc) * 100)}%` : '本月暂无收入';

    const dim = daysInMonth(curMo);
    const daysLeft = dim - now.getDate() + 1;

    // 今天 / 本周 / 本年
    const weekStart = mondayOfStr(today);
    const weekEnd = addDaysStr(weekStart, 6);
    const todayRecs = records.filter(r => r.date === today);
    const weekRecs = rangeRecords(records, weekStart, weekEnd);
    const yearRecs = records.filter(r => r.date.startsWith(yearStr));

    const dayOutMap = new Map<string, number>();
    const monthOutArr = Array.from({ length: 12 }, () => 0);
    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      if (r.type !== 'expense') {
        continue;
      }
      dayOutMap.set(r.date, (dayOutMap.get(r.date) ?? 0) + r.amount);
      if (r.date.startsWith(yearStr)) {
        const mi = Number(r.date.slice(5, 7)) - 1;
        if (mi >= 0 && mi < 12) {
          monthOutArr[mi] += r.amount;
        }
      }
    }

    const sparkToday = Array.from({ length: 7 }, (_, i) =>
      dayOutMap.get(addDaysStr(today, i - 6)) ?? 0,
    );
    const sparkWeek = Array.from({ length: 7 }, (_, i) =>
      dayOutMap.get(addDaysStr(weekStart, i)) ?? 0,
    );

    // 本月每日支出
    const daily = Array.from({ length: dim }, () => 0);
    const outRecs = mRecs.filter(r => r.type === 'expense');
    const inRecs = mRecs.filter(r => r.type === 'income');
    outRecs.forEach(r => {
      const idx = Number(r.date.slice(8, 10)) - 1;
      if (idx >= 0 && idx < dim) {
        daily[idx] += r.amount;
      }
    });
    const mPad = String(curMo.m).padStart(2, '0');
    const dailyLabels = daily.map((_, i) => `${mPad}.${String(i + 1).padStart(2, '0')}`);

    const outRank = rankByCat(outRecs).slice(0, 5).map(([key, val]) => ({
      cat: catOf('expense', key),
      val,
      count: outRecs.filter(r => r.cat === key).length,
      pct: out > 0 ? (val / out) * 100 : 0,
    }));

    const inRank = rankByCat(inRecs).map(([key, val]) => ({
      cat: catOf('income', key),
      val,
      count: inRecs.filter(r => r.cat === key).length,
      pct: inc > 0 ? (val / inc) * 100 : 0,
    }));

    return {
      out,
      inc,
      bal,
      ratioPct,
      ratioLabel,
      daysLeft,
      todayOut: sumByType(todayRecs, 'expense'),
      todayIn: sumByType(todayRecs, 'income'),
      weekOut: sumByType(weekRecs, 'expense'),
      weekIn: sumByType(weekRecs, 'income'),
      yearOut: sumByType(yearRecs, 'expense'),
      yearIn: sumByType(yearRecs, 'income'),
      sparkToday,
      sparkWeek,
      sparkYear: monthOutArr,
      daily,
      dailyLabels,
      dailyAvg: out / Math.max(now.getDate(), 1),
      outCount: outRecs.length,
      inCount: inRecs.length,
      outRank,
      inRank,
    };
  }, [curMo, now, records, today, yearStr]);

  const totalBudget = budgets.total || 0;
  const remainBudget = totalBudget - stats.out;
  const dailyAvail = Math.floor(Math.max(remainBudget, 0) / Math.max(stats.daysLeft, 1));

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
          paddingTop: insets.top + 8,
          paddingBottom: layout.tabbarHeight + insets.bottom + 32,
        }}>
        {/* 英雄卡 */}
        <View style={styles.heroCard}>
          <Animated.Image
            source={HERO_IMG}
            resizeMode="cover"
            style={[styles.heroImg, heroImgStyle]}
          />
          <LinearGradient
            colors={[
              'rgba(44, 30, 22, 0.45)',
              'rgba(44, 30, 22, 0.22)',
              'rgba(44, 30, 22, 0.04)',
              'rgba(44, 30, 22, 0)',
            ]}
            locations={[0, 0.48, 0.78, 1]}
            start={{ x: 0, y: 0.2 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={['rgba(44, 30, 22, 0)', 'rgba(44, 30, 22, 0.22)', 'rgba(44, 30, 22, 0.64)']}
            locations={[0.50, 0.76, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.heroBody}>
            <Text style={styles.heroTopLabel}>{curMo.m}月 · 月度结余</Text>

            <View style={styles.heroAmountRow}>
              <MoneyText
                cents={stats.bal}
                animated
                style={styles.heroAmount}
                maskVariant="hero"
                maskColor="#ffffff"
                maskMinHeight={44}
              />
              <CircleButton
                icon={privacy ? 'eye-off' : 'eye'}
                variant="heroEye"
                accessibilityLabel={privacy ? '显示金额' : '隐藏金额'}
                onPress={handleTogglePrivacy}
              />
            </View>

            <View style={styles.heroPills}>
              <View style={styles.heroPill}>
                <UiIcon name="trend-up" size={16} color="#ffffff" />
                <Text style={styles.heroPillText}>收入 </Text>
                <MoneyText
                  cents={stats.inc}
                  animated
                  style={styles.heroPillNum}
                  maskVariant="light"
                  maskColor="#ffffff"
                  maskDotSize={4}
                />
              </View>
              <View style={styles.heroPill}>
                <UiIcon name="trend-down" size={16} color="#ffffff" />
                <Text style={styles.heroPillText}>支出 </Text>
                <MoneyText
                  cents={stats.out}
                  animated
                  style={styles.heroPillNum}
                  maskVariant="light"
                  maskColor="#ffffff"
                  maskDotSize={4}
                />
              </View>
            </View>

            <View style={styles.heroRatio}>
              <View style={styles.ratioTrack}>
                <LinearGradient
                  colors={[colors.peach1, colors.peach2]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.ratioFill, { width: `${stats.ratioPct}%` }]}
                />
              </View>
              <Text style={styles.ratioText}>{stats.ratioLabel}</Text>
            </View>
          </View>
        </View>

        {/* 预算横幅 */}
        <AppPressable
          onPress={() => navigation.navigate('Budget')}
          style={styles.banner}
          pressedStyle={styles.bannerPressed}>
          <View style={styles.bannerTextWrap}>
            {!totalBudget ? (
              <Text style={styles.bannerText}>设置预算，让每一笔都心中有数</Text>
            ) : remainBudget < 0 ? (
              <View style={styles.bannerInlineRow}>
                <Text style={styles.bannerText}>本月预算已超 </Text>
                <MoneyText
                  cents={-remainBudget}
                  short
                  prefix="¥"
                  style={styles.bannerNum}
                  maskColor="#a84d22"
                  maskDotSize={4}
                />
                <Text style={styles.bannerText}>，注意控制节奏</Text>
              </View>
            ) : (
              <View style={styles.bannerInlineRow}>
                <Text style={styles.bannerText}>本月预算剩余 </Text>
                <MoneyText
                  cents={remainBudget}
                  short
                  prefix="¥"
                  style={styles.bannerNum}
                  maskColor="#a84d22"
                  maskDotSize={4}
                />
                <Text style={styles.bannerText}>，日均还可花 </Text>
                <MoneyText
                  cents={dailyAvail}
                  short
                  prefix="¥"
                  style={styles.bannerNum}
                  maskColor="#a84d22"
                  maskDotSize={4}
                />
              </View>
            )}
          </View>
          <View style={styles.bannerGo}>
            <Text style={styles.bannerGoText}>{totalBudget ? '查看' : '去设置'}</Text>
            <UiIcon name="chevron-right" size={16} color={colors.coral} />
          </View>
        </AppPressable>

        {/* 今天 / 本周 / 本年 三磁贴 */}
        <View style={styles.trio}>
          <AppPressable
            onPress={() => {
              drillToRecords('all', null, curMo);
              navigation.navigate('Records');
            }}
            style={[styles.trioTile, shadows.card]}
            pressedStyle={styles.tilePressed}>
            <View style={styles.tileHead}>
              <CatIcon name="calendar" color="#2aa79b" fill="#c6ece5" size={24} />
              <Text style={styles.tileTitle}>今天</Text>
            </View>
            <MoneyText
              cents={stats.todayOut}
              style={styles.tileOut}
              maskColor={colors.expense}
              maskMinHeight={24}
            />
            <View style={styles.tileInRow}>
              <Text style={styles.tileInLabel}>收 </Text>
              <MoneyText
                cents={stats.todayIn}
                style={styles.tileInNum}
                maskColor={colors.income}
                maskDotSize={3.5}
              />
            </View>
            <SparkBars values={stats.sparkToday} />
          </AppPressable>

          <AppPressable
            onPress={() => {
              setReportMode('week');
              setReportWeekStart(mondayOfStr(today));
              navigation.navigate('Reports');
            }}
            style={[styles.trioTile, shadows.card]}
            pressedStyle={styles.tilePressed}>
            <View style={styles.tileHead}>
              <CatIcon name="week" color="#4a7de0" fill="#cfe0ff" size={24} />
              <Text style={styles.tileTitle}>本周</Text>
            </View>
            <MoneyText
              cents={stats.weekOut}
              style={styles.tileOut}
              maskColor={colors.expense}
              maskMinHeight={24}
            />
            <View style={styles.tileInRow}>
              <Text style={styles.tileInLabel}>收 </Text>
              <MoneyText
                cents={stats.weekIn}
                style={styles.tileInNum}
                maskColor={colors.income}
                maskDotSize={3.5}
              />
            </View>
            <SparkBars values={stats.sparkWeek} />
          </AppPressable>

          <AppPressable
            onPress={() => {
              setReportMode('year');
              setReportYear(now.getFullYear());
              navigation.navigate('Reports');
            }}
            style={[styles.trioTile, shadows.card]}
            pressedStyle={styles.tilePressed}>
            <View style={styles.tileHead}>
              <CatIcon name="yen" color="#e9932f" fill="#ffe0c2" size={24} />
              <Text style={styles.tileTitle}>本年</Text>
            </View>
            <MoneyText
              cents={stats.yearOut}
              short={Math.abs(stats.yearOut) >= 1000000}
              style={styles.tileOut}
              maskColor={colors.expense}
              maskMinHeight={24}
            />
            <View style={styles.tileInRow}>
              <Text style={styles.tileInLabel}>收 </Text>
              <MoneyText
                cents={stats.yearIn}
                short={Math.abs(stats.yearIn) >= 1000000}
                style={styles.tileInNum}
                maskColor={colors.income}
                maskDotSize={3.5}
              />
            </View>
            <SparkBars values={stats.sparkYear} />
          </AppPressable>
        </View>

        {/* 本月每日支出折线图 */}
        <Card style={styles.sectionCard}>
          <Text style={styles.cardTitle}>本月每日支出统计</Text>
          {stats.outCount === 0 ? (
            <EmptyState
              variant="chart"
              artSize={86}
              minHeight={184}
              title="本月暂无支出趋势"
              subtitle="记一笔后这里会呈现每日消费曲线"
            />
          ) : (
            <LineChart
              values={stats.daily}
              labels={stats.dailyLabels}
              color={colors.expense}
              word="支出"
              initialIndex={Math.max(0, now.getDate() - 1)}
              avg={stats.dailyAvg}
              idPrefix="home-line"
            />
          )}
        </Card>

        {/* 本月分类支出 */}
        <Card style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>本月分类支出</Text>
            <View style={styles.cardMeta}>
              <NumText style={styles.cardMetaNum}>{stats.outCount}</NumText>
              <Text style={styles.cardMetaText}> 笔 · 共 </Text>
              <MoneyText
                cents={stats.out}
                style={[styles.cardMetaNum, { color: colors.expense }]}
                maskColor={colors.expense}
                maskDotSize={4}
              />
            </View>
          </View>

          {stats.outRank.length === 0 ? (
            <EmptyState
              variant="category"
              artSize={80}
              minHeight={172}
              title="本月还没有支出记录"
              subtitle="记下第一笔日常开销，分类排行会自动汇总"
              actionLabel="记一笔"
              onAction={() => openRecordSheet()}
            />
          ) : (
            <View style={styles.rankList}>
              {stats.outRank.map((item, idx) => (
                <AppPressable
                  key={item.cat.key}
                  onPress={() => {
                    drillToRecords('expense', item.cat.key, curMo);
                    navigation.navigate('Records');
                  }}
                  style={[
                    styles.rankRow,
                    idx === stats.outRank.length - 1 && styles.rankRowLast,
                  ]}
                  pressedStyle={styles.rowPressed}>
                  <NumText style={styles.rankIdx}>{idx + 1}</NumText>
                  <CatIcon
                    name={item.cat.icon}
                    color={item.cat.color}
                    fill={item.cat.fill}
                    size={32}
                  />
                  <View style={styles.rankMain}>
                    <View style={styles.rankHead}>
                      <Text style={styles.rankName}>{item.cat.name}</Text>
                      <NumText style={styles.rankCnt}>{item.count} 笔</NumText>
                    </View>
                    <View style={styles.rankBarTrack}>
                      <View
                        style={[
                          styles.rankBarFill,
                          { width: `${item.pct}%`, backgroundColor: item.cat.color },
                        ]}
                      />
                    </View>
                  </View>
                  <MoneyText
                    cents={item.val}
                    style={styles.rankAmt}
                    maskVariant="pill"
                    maskColor={colors.ink}
                  />
                </AppPressable>
              ))}
            </View>
          )}

          <AppPressable
            onPress={() => {
              setReportMode('month');
              setReportMonth(curMo);
              setReportType('expense');
              navigation.navigate('Reports');
            }}
            style={styles.cardMore}
            pressedStyle={styles.rowPressed}>
            <Text style={styles.cardMoreText}>查看全部报表</Text>
            <UiIcon name="chevron-right" size={16} color={colors.ink3} />
          </AppPressable>
        </Card>

        {/* 本月分类收入 */}
        <Card style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>本月分类收入</Text>
            <View style={styles.cardMeta}>
              <NumText style={styles.cardMetaNum}>{stats.inCount}</NumText>
              <Text style={styles.cardMetaText}> 笔 · 共 </Text>
              <MoneyText
                cents={stats.inc}
                style={[styles.cardMetaNum, { color: colors.income }]}
                maskColor={colors.income}
                maskDotSize={4}
              />
            </View>
          </View>

          {stats.inRank.length === 0 ? (
            <EmptyState
              variant="category"
              artSize={80}
              minHeight={164}
              title="本月还没有收入记录"
              subtitle="工资、奖金或兼职入账后会汇总在这里"
            />
          ) : (
            <View style={styles.rankList}>
              {stats.inRank.map((item, idx) => (
                <AppPressable
                  key={item.cat.key}
                  onPress={() => {
                    drillToRecords('income', item.cat.key, curMo);
                    navigation.navigate('Records');
                  }}
                  style={[
                    styles.rankRow,
                    idx === stats.inRank.length - 1 && styles.rankRowLast,
                  ]}
                  pressedStyle={styles.rowPressed}>
                  <NumText style={styles.rankIdx}>{idx + 1}</NumText>
                  <CatIcon
                    name={item.cat.icon}
                    color={item.cat.color}
                    fill={item.cat.fill}
                    size={32}
                  />
                  <View style={styles.rankMain}>
                    <View style={styles.rankHead}>
                      <Text style={styles.rankName}>{item.cat.name}</Text>
                      <NumText style={styles.rankCnt}>{item.count} 笔</NumText>
                    </View>
                    <View style={styles.rankBarTrack}>
                      <View
                        style={[
                          styles.rankBarFill,
                          { width: `${item.pct}%`, backgroundColor: item.cat.color },
                        ]}
                      />
                    </View>
                  </View>
                  <MoneyText
                    cents={item.val}
                    style={[styles.rankAmt, { color: colors.income }]}
                    maskVariant="pill"
                    maskColor={colors.income}
                  />
                </AppPressable>
              ))}
            </View>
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
  heroCard: {
    marginHorizontal: 16,
    marginTop: 8,
    minHeight: 166,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: '#5c4334',
    shadowColor: '#78543c',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 6,
  },
  heroImg: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  heroBody: {
    padding: 16,
  },
  heroTopLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.94)',
    letterSpacing: 0.5,
  },
  heroAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    minHeight: 44,
  },
  heroAmount: {
    fontSize: 40,
    lineHeight: 44,
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(46, 32, 24, 0.30)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  heroPillText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#ffffff',
  },
  heroPillNum: {
    fontSize: 14,
    color: '#ffffff',
  },
  heroRatio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  ratioTrack: {
    flex: 1,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    overflow: 'hidden',
  },
  ratioFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  ratioText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.96)',
    textShadowColor: 'rgba(38, 24, 16, 0.65)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.peachBg,
    borderWidth: 1,
    borderColor: 'rgba(226, 101, 58, 0.14)',
    borderRadius: radius.ctrl,
  },
  bannerPressed: {
    backgroundColor: '#fbe4d2',
  },
  bannerTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  bannerInlineRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  bannerText: {
    fontSize: 14,
    color: '#a84d22',
    lineHeight: 20,
  },
  bannerNum: {
    fontSize: 14,
    color: '#a84d22',
  },
  bannerGo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  bannerGoText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.coral,
  },
  trio: {
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
  },
  trioTile: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 12,
    gap: 4,
    overflow: 'hidden',
  },
  tilePressed: {
    transform: [{ scale: 0.97 }],
  },
  tileHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tileTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
  },
  tileOut: {
    fontSize: 20,
    lineHeight: 24,
    color: colors.expense,
  },
  tileInRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 17,
  },
  tileInLabel: {
    fontSize: 12,
    color: colors.ink3,
  },
  tileInNum: {
    fontSize: 12,
    color: colors.income,
  },
  sparkWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 20,
    marginTop: 4,
  },
  sparkBar: {
    flex: 1,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    borderBottomLeftRadius: 1,
    borderBottomRightRadius: 1,
    backgroundColor: '#c6ece5',
    minHeight: 2,
  },
  sparkBarHot: {
    backgroundColor: colors.expense,
  },
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
    lineHeight: 22,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardMetaText: {
    fontSize: 12,
    color: colors.ink3,
  },
  cardMetaNum: {
    fontSize: 14,
    color: colors.ink2,
  },
  rankList: {
    marginTop: 4,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rankRowLast: {
    borderBottomWidth: 0,
  },
  rowPressed: {
    backgroundColor: colors.fillSoft,
  },
  rankIdx: {
    width: 16,
    fontSize: 14,
    color: colors.ink3,
    textAlign: 'center',
  },
  rankMain: {
    flex: 1,
    minWidth: 0,
  },
  rankHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 4,
  },
  rankName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  rankCnt: {
    fontSize: 11,
    color: colors.ink3,
    fontFamily: 'BarlowSemiCondensed-Regular',
  },
  rankBarTrack: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
    overflow: 'hidden',
  },
  rankBarFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  rankAmt: {
    fontSize: 18,
    color: colors.ink,
  },
  cardMore: {
    marginTop: 8,
    marginHorizontal: -16,
    marginBottom: -16,
    paddingTop: 10,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
  },
  cardMoreText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
  },
});
