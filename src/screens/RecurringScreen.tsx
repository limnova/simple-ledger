import React, { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { UiIcon } from '../components/icons/UiIcon';
import { AppPressable } from '../components/ui/AppPressable';
import { Card } from '../components/ui/Card';
import { CircleButton } from '../components/ui/CircleButton';
import { GradientButton } from '../components/ui/GradientButton';
import { PaperBg } from '../components/ui/PaperBg';
import { useTodayKey } from '../hooks/useTodayKey';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, layout, radius, shadows, textStyles } from '../theme/tokens';
import type { RecurringRule } from '../types/ledger';
import { catOf } from '../utils/ledger';
import { RecurringRuleCard } from './recurring/RecurringRuleCard';

interface QuickTemplate {
  label: string;
  sub: string;
  preset: Partial<Omit<RecurringRule, 'id' | 'ts' | 'lastGeneratedDate'>>;
}

const QUICK_TEMPLATES: readonly QuickTemplate[] = [
  {
    label: '工作日通勤',
    sub: '交通 · 仅工作日',
    preset: {
      type: 'expense',
      cat: 'transport',
      note: '上下班公交',
      frequency: 'workdays',
      amount: 400,
    },
  },
  {
    label: '每天早餐',
    sub: '餐饮 · 每天',
    preset: {
      type: 'expense',
      cat: 'food',
      note: '早餐',
      frequency: 'daily',
      amount: 1000,
    },
  },
  {
    label: '每月房租',
    sub: '居家 · 每月 1 日',
    preset: {
      type: 'expense',
      cat: 'housing',
      note: '房租',
      frequency: 'monthly',
      dayOfMonth: 1,
      amount: 200000,
    },
  },
  {
    label: '每月工资',
    sub: '工资 · 每月 15 日',
    preset: {
      type: 'income',
      cat: 'salary',
      note: '工资',
      frequency: 'monthly',
      dayOfMonth: 15,
    },
  },
];

export function RecurringScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { today } = useTodayKey();

  const recurringRules = useLedgerStore(s => s.recurringRules);
  const customCategories = useLedgerStore(s => s.customCategories);
  const toggleRecurringRule = useLedgerStore(s => s.toggleRecurringRule);
  const syncRecurringRecords = useLedgerStore(s => s.syncRecurringRecords);

  const openRecurringSheet = useUiStore(s => s.openRecurringSheet);
  const showToast = useUiStore(s => s.showToast);

  const handleGoBack = useCallback(() => navigation.goBack(), [navigation]);

  const handleAdd = useCallback(() => {
    openRecurringSheet(null);
  }, [openRecurringSheet]);

  const handleEdit = useCallback(
    (rule: RecurringRule) => {
      openRecurringSheet(rule);
    },
    [openRecurringSheet],
  );

  const handleToggle = useCallback(
    (id: string) => {
      toggleRecurringRule(id, today);
      const added = syncRecurringRecords(today);
      if (added > 0) {
        showToast(`已启用并自动记入今日账单`);
      }
    },
    [showToast, syncRecurringRecords, today, toggleRecurringRule],
  );

  const headerStyle = useMemo(
    () => [styles.header, { paddingTop: insets.top + 12 }],
    [insets.top],
  );

  const contentContainerStyle = useMemo(
    () => ({ paddingBottom: insets.bottom + 32 }),
    [insets.bottom],
  );

  const enabledCount = useMemo(
    () => recurringRules.filter(r => r.enabled).length,
    [recurringRules],
  );

  return (
    <PaperBg style={styles.screen}>
      <View style={headerStyle}>
        <CircleButton
          icon="arrow-left"
          variant="card"
          accessibilityLabel="返回"
          onPress={handleGoBack}
        />
        <Text style={styles.headerTitle}>固定账单</Text>
        <AppPressable
          accessibilityRole="button"
          accessibilityLabel="新增固定账单"
          hitSlop={layout.hitSlop}
          onPress={handleAdd}
          style={[styles.addPill, shadows.card]}
          pressedStyle={styles.addPillPressed}>
          <UiIcon name="plus" size={16} color={colors.coral} />
          <Text style={styles.addPillText}>新增</Text>
        </AppPressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={contentContainerStyle}>
        <View style={styles.tipBanner}>
          <UiIcon name="info" size={18} color={colors.coralDeep} />
          <Text style={styles.tipText}>
            到期自动记入流水，联动日历区分法定节假日与补班。某天临时变动（如公交改打车）直接在流水里修改当天金额即可，不影响后续规则。
          </Text>
        </View>

        {recurringRules.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>
              已设规则（{enabledCount}/{recurringRules.length} 启用）
            </Text>
            <View style={[styles.listWrap, shadows.card]}>
              {recurringRules.map((rule, idx) => (
                <RecurringRuleCard
                  key={rule.id}
                  rule={rule}
                  category={catOf(rule.type, rule.cat, customCategories)}
                  isFirst={idx === 0}
                  isLast={idx === recurringRules.length - 1}
                  onPress={handleEdit}
                  onToggle={handleToggle}
                />
              ))}
            </View>
          </>
        ) : (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>还没有固定账单</Text>
            <Text style={styles.emptySub}>
              把每天必买或工作日通勤设成固定账单，到点自动入账，省去每天手记。
            </Text>
            <GradientButton
              label="添加第一条固定账单"
              onPress={handleAdd}
              style={styles.emptyBtn}
            />
          </Card>
        )}

        <Text style={styles.sectionTitle}>常用模板</Text>
        <View style={styles.templateGrid}>
          {QUICK_TEMPLATES.map(tpl => (
            <AppPressable
              key={tpl.label}
              accessibilityRole="button"
              onPress={() => openRecurringSheet(null, tpl.preset)}
              style={[styles.templateCard, shadows.card]}
              pressedStyle={styles.templatePressed}>
              <Text style={styles.templateTitle}>{tpl.label}</Text>
              <Text style={styles.templateSub}>{tpl.sub}</Text>
            </AppPressable>
          ))}
        </View>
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
  addPill: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: layout.circSize,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
  },
  addPillPressed: {
    backgroundColor: colors.fillSoft,
  },
  addPillText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.coral,
  },
  tipBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 8,
    padding: 12,
    borderRadius: radius.ctrl,
    backgroundColor: colors.peachBg,
    borderWidth: 1,
    borderColor: colors.peach1,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: colors.ink2,
  },
  sectionTitle: {
    ...textStyles.label,
    marginHorizontal: 20,
    marginTop: 18,
    marginBottom: 8,
  },
  listWrap: {
    marginHorizontal: 16,
    borderRadius: radius.card,
    backgroundColor: colors.card,
  },
  emptyCard: {
    marginHorizontal: 16,
    marginTop: 14,
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    ...textStyles.cardTitle,
    marginBottom: 6,
  },
  emptySub: {
    ...textStyles.caption,
    textAlign: 'center',
    marginBottom: 16,
  },
  emptyBtn: {
    alignSelf: 'stretch',
  },
  templateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginHorizontal: 16,
  },
  templateCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: colors.card,
    borderRadius: radius.ctrl,
    padding: 14,
    gap: 4,
  },
  templatePressed: {
    backgroundColor: colors.fillSoft,
  },
  templateTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  templateSub: {
    fontSize: 12,
    color: colors.ink3,
  },
});
