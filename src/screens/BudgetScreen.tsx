import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CircleButton } from '../components/ui/CircleButton';
import { PaperBg } from '../components/ui/PaperBg';
import { useTodayKey } from '../hooks/useTodayKey';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors } from '../theme/tokens';
import { monthLabel } from '../utils/ledger';
import { BudgetOverviewCard } from './budget/BudgetOverviewCard';
import { CategoryBudgetList } from './budget/CategoryBudgetList';
import { useBudgetStats } from './budget/useBudgetStats';

export function BudgetScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { today, currentMo } = useTodayKey();

  const records = useLedgerStore(s => s.records);
  const budgets = useLedgerStore(s => s.budgets);
  const privacy = useLedgerStore(s => s.privacy);
  const customCategories = useLedgerStore(s => s.customCategories);
  const openBudgetSheet = useUiStore(s => s.openBudgetSheet);

  const stats = useBudgetStats(records, budgets, customCategories, currentMo, today);

  const handleEditTotal = useCallback(() => {
    openBudgetSheet('total');
  }, [openBudgetSheet]);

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
        <Text style={styles.headerMonth}>{monthLabel(currentMo)}</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <BudgetOverviewCard
          stats={stats}
          privacy={privacy}
          onEditTotal={handleEditTotal}
        />

        <CategoryBudgetList
          total={stats.total}
          allocTotal={stats.allocTotal}
          sortedCats={stats.sortedCats}
          catBudgets={budgets.cats}
          catSpent={stats.catSpent}
          onPressCategory={openBudgetSheet}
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
});
