import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BudgetRing } from '../components/charts/BudgetRing';
import { CatIcon } from '../components/icons/CatIcon';
import { UiIcon } from '../components/icons/UiIcon';
import { AppPressable } from '../components/ui/AppPressable';
import { Card } from '../components/ui/Card';
import { CircleButton } from '../components/ui/CircleButton';
import { AmountMask, MoneyText } from '../components/ui/MoneyText';
import { NumText } from '../components/ui/NumText';
import { PaperBg } from '../components/ui/PaperBg';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, layout, radius } from '../theme/tokens';
import {
  currentMonth,
  daysInMonth,
  getCategoriesForType,
  monthLabel,
  monthRecords,
  sumByType,
} from '../utils/ledger';

export function BudgetScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const records = useLedgerStore(s => s.records);
  const budgets = useLedgerStore(s => s.budgets);
  const privacy = useLedgerStore(s => s.privacy);
  const customCategories = useLedgerStore(s => s.customCategories);
  const openBudgetSheet = useUiStore(s => s.openBudgetSheet);

  const curMo = currentMonth();
  const now = new Date();
  const dim = daysInMonth(curMo);
  const daysLeft = Math.max(dim - now.getDate() + 1, 1);

  const { spent, catSpent, sortedCats, allocTotal } = useMemo(() => {
    const mRecs = monthRecords(records, curMo);
    const sp = sumByType(mRecs, 'expense');
    const cMap = new Map<string, number>();
    mRecs
      .filter(r => r.type === 'expense')
      .forEach(r => {
        cMap.set(r.cat, (cMap.get(r.cat) ?? 0) + r.amount);
      });

    const expenseCats = getCategoriesForType('expense', customCategories);
    const sorted = [...expenseCats].sort((a, b) => {
      const ba = budgets.cats[a.key] ?? 0;
      const bb = budgets.cats[b.key] ?? 0;
      return Number(bb > 0) - Number(ba > 0) || bb - ba;
    });

    const alloc = Object.values(budgets.cats).reduce((acc, v) => acc + v, 0);
    return { spent: sp, catSpent: cMap, sortedCats: sorted, allocTotal: alloc };
  }, [budgets.cats, curMo, customCategories, records]);

  const total = budgets.total || 0;
  const remain = total - spent;
  const pct = total > 0 ? spent / total : 0;
  const timePct = now.getDate() / dim;

  const spendBarColor =
    pct >= 1
      ? colors.danger
      : pct > timePct + 0.1
        ? colors.warn
        : colors.peach2;

  let verdictText = '设置总预算后开始跟踪节奏';
  let verdictColor: string = colors.ink3;
  if (total > 0) {
    if (pct >= 1) {
      verdictText = '已超支，先暂停非必要支出';
      verdictColor = colors.danger;
    } else if (pct > timePct + 0.1) {
      verdictText = '支出快于时间进度，稍微放慢';
      verdictColor = colors.warn;
    } else {
      verdictText = '支出节奏健康，保持';
      verdictColor = colors.ok;
    }
  }

  return (
    <PaperBg style={styles.screen}>
      {/* 子页头部 */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <CircleButton
          icon="arrow-left"
          variant="card"
          accessibilityLabel="返回"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>预算</Text>
        <Text style={styles.headerMonth}>{monthLabel(curMo)}</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        {/* 预算概览卡 */}
        <Card style={styles.sectionCard}>
          <BudgetRing total={total} spent={spent} />

          <View style={styles.metaList}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>总预算</Text>
              {total > 0 ? (
                <MoneyText
                  cents={total}
                  prefix="¥"
                  style={styles.metaVal}
                  maskColor={colors.ink}
                  maskDotSize={4}
                />
              ) : (
                <Text style={styles.metaValText}>未设置</Text>
              )}
            </View>

            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>已支出</Text>
              <MoneyText
                cents={spent}
                prefix="¥"
                style={styles.metaVal}
                maskColor={colors.ink}
                maskDotSize={4}
              />
            </View>

            <View style={[styles.metaRow, styles.metaRowLast]}>
              <Text style={styles.metaLabel}>日均可用</Text>
              {total <= 0 ? (
                <Text style={styles.metaValText}>—</Text>
              ) : remain > 0 ? (
                <MoneyText
                  cents={Math.floor(remain / daysLeft)}
                  prefix="¥"
                  style={styles.metaVal}
                  maskColor={colors.ink}
                  maskDotSize={4}
                />
              ) : privacy ? (
                <AmountMask color={colors.ink} dotSize={4} />
              ) : (
                <NumText style={styles.metaVal}>¥0.00</NumText>
              )}
            </View>
          </View>

          {/* 节奏对比 */}
          <View style={styles.paceWrap}>
            <View style={styles.paceRow}>
              <Text style={styles.paceLabel}>时间进度</Text>
              <View style={styles.paceBarTrack}>
                <View
                  style={[
                    styles.paceBarFill,
                    {
                      width: `${Math.min(timePct * 100, 100)}%`,
                      backgroundColor: colors.line3,
                    },
                  ]}
                />
              </View>
              <NumText style={styles.pacePct}>{Math.round(timePct * 100)}%</NumText>
            </View>

            <View style={styles.paceRow}>
              <Text style={styles.paceLabel}>支出进度</Text>
              <View style={styles.paceBarTrack}>
                <View
                  style={[
                    styles.paceBarFill,
                    {
                      width: `${Math.min(pct * 100, 100)}%`,
                      backgroundColor: spendBarColor,
                    },
                  ]}
                />
              </View>
              <NumText style={styles.pacePct}>{Math.round(pct * 100)}%</NumText>
            </View>

            <Text style={[styles.verdict, { color: verdictColor }]}>
              {verdictText}
            </Text>
          </View>

          {total > 0 && pct >= 1 ? (
            <View style={styles.alertBanner}>
              <UiIcon name="alert" size={16} color={colors.danger} />
              <Text style={styles.alertText}>
                本月支出已超出总预算，注意控制节奏
              </Text>
            </View>
          ) : null}

          <AppPressable
            onPress={() => openBudgetSheet('total')}
            style={styles.editTotalBtn}
            pressedStyle={styles.editTotalBtnPressed}>
            <Text style={styles.editTotalBtnText}>调整总预算</Text>
          </AppPressable>
        </Card>

        {/* 分类预算卡 */}
        <Card style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>分类预算</Text>
            {total > 0 ? (
              <View style={styles.allocSubRow}>
                <Text style={styles.cardSub}>已分配 </Text>
                <MoneyText
                  cents={allocTotal}
                  short
                  prefix="¥"
                  style={styles.cardSubNum}
                  maskColor={colors.ink3}
                  maskDotSize={3.5}
                />
                <Text style={styles.cardSub}> / 总 </Text>
                <MoneyText
                  cents={total}
                  short
                  prefix="¥"
                  style={styles.cardSubNum}
                  maskColor={colors.ink3}
                  maskDotSize={3.5}
                />
                <Text style={styles.cardSub}> · 点击设置</Text>
              </View>
            ) : (
              <Text style={styles.cardSub}>点击设置</Text>
            )}
          </View>

          <View style={styles.catList}>
            {sortedCats.map((c, idx) => {
              const b = budgets.cats[c.key] ?? 0;
              const sp = catSpent.get(c.key) ?? 0;
              const over = b > 0 && sp > b;
              const p = b > 0 ? Math.min(sp / b, 1) : 0;
              const barColor = over
                ? colors.danger
                : p >= 0.75
                  ? colors.warn
                  : c.color;

              return (
                <AppPressable
                  key={c.key}
                  onPress={() => openBudgetSheet(c.key)}
                  style={[
                    styles.catRow,
                    idx === sortedCats.length - 1 && styles.catRowLast,
                  ]}
                  pressedStyle={styles.catRowPressed}>
                  <CatIcon name={c.icon} color={c.color} fill={c.fill} size={32} />
                  <View style={styles.catMain}>
                    <View style={styles.catTop}>
                      <Text style={styles.catName}>{c.name}</Text>
                      {b > 0 ? (
                        <View style={styles.catNumRow}>
                          <MoneyText
                            cents={sp}
                            short
                            prefix="¥"
                            style={[
                              styles.catNumStrong,
                              over && { color: colors.danger },
                            ]}
                            maskColor={over ? colors.danger : colors.ink2}
                            maskDotSize={3.5}
                          />
                          <Text
                            style={[
                              styles.catNumLight,
                              over && { color: colors.danger },
                            ]}>
                            {' '}
                            /{' '}
                          </Text>
                          <MoneyText
                            cents={b}
                            short
                            style={[
                              styles.catNumLight,
                              over && { color: colors.danger },
                            ]}
                            maskColor={over ? colors.danger : colors.ink2}
                            maskDotSize={3.5}
                          />
                          {over ? (
                            <Text style={styles.catOverTag}> · 超支</Text>
                          ) : null}
                        </View>
                      ) : (
                        <View style={styles.catNumRow}>
                          {sp > 0 ? (
                            <>
                              <Text style={styles.catUnset}>已花 </Text>
                              <MoneyText
                                cents={sp}
                                short
                                prefix="¥"
                                style={styles.catUnsetNum}
                                maskColor={colors.ink3}
                                maskDotSize={3.5}
                              />
                              <Text style={styles.catUnset}> · </Text>
                            </>
                          ) : null}
                          <Text style={styles.catUnset}>未设置</Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.catBarTrack}>
                      <View
                        style={[
                          styles.catBarFill,
                          { width: `${p * 100}%`, backgroundColor: barColor },
                        ]}
                      />
                    </View>
                  </View>
                  <UiIcon name="chevron-right" size={16} color={colors.ink3} />
                </AppPressable>
              );
            })}
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  headerMonth: {
    marginLeft: 'auto',
    fontSize: 12,
    color: colors.ink3,
  },
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  metaList: {
    marginTop: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderBottomColor: colors.line,
  },
  metaRowLast: {
    borderBottomWidth: 0,
  },
  metaLabel: {
    fontSize: 14,
    color: colors.ink2,
  },
  metaVal: {
    fontSize: 14,
    color: colors.ink,
  },
  metaValText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  paceWrap: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: 8,
  },
  paceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paceLabel: {
    width: 60,
    fontSize: 12,
    color: colors.ink2,
  },
  paceBarTrack: {
    flex: 1,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
    overflow: 'hidden',
  },
  paceBarFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  pacePct: {
    width: 40,
    textAlign: 'right',
    fontSize: 12,
    color: colors.ink2,
  },
  verdict: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 4,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerBg,
    borderRadius: radius.ctrl,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 12,
  },
  alertText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    color: colors.danger,
  },
  editTotalBtn: {
    marginTop: 16,
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editTotalBtnPressed: {
    backgroundColor: colors.line2,
  },
  editTotalBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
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
  },
  allocSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  cardSub: {
    fontSize: 12,
    color: colors.ink3,
  },
  cardSubNum: {
    fontSize: 12,
    color: colors.ink3,
  },
  catList: {
    marginTop: 4,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  catRowLast: {
    borderBottomWidth: 0,
  },
  catRowPressed: {
    backgroundColor: colors.fillSoft,
  },
  catMain: {
    flex: 1,
    minWidth: 0,
  },
  catTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  catName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  catNumRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  catNumStrong: {
    fontSize: 12,
    color: colors.ink2,
  },
  catNumLight: {
    fontSize: 12,
    color: colors.ink2,
    fontFamily: 'BarlowSemiCondensed-Regular',
  },
  catOverTag: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.danger,
  },
  catUnset: {
    fontSize: 12,
    color: colors.ink3,
  },
  catUnsetNum: {
    fontSize: 12,
    color: colors.ink3,
    fontFamily: 'BarlowSemiCondensed-Regular',
  },
  catBarTrack: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
    marginTop: 6,
    overflow: 'hidden',
  },
  catBarFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
