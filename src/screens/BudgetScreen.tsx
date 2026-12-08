import React, { useCallback } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CircleButton } from '../components/ui/CircleButton';
import { PaperBg } from '../components/ui/PaperBg';
import { useTodayKey } from '../hooks/useTodayKey';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { triggerHaptic } from '../utils/haptics';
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
    triggerHaptic('selection');
    openBudgetSheet('total');
  }, [openBudgetSheet]);

  const handlePressCategory = useCallback(
    (catKey: string) => {
      triggerHaptic('selection');
      openBudgetSheet(catKey);
    },
    [openBudgetSheet],
  );

  return (
    <PaperBg>
      {/* 子页头部 */}
      <View
        className="flex-row items-center gap-s3 px-s4 pb-s2"
        style={{ paddingTop: insets.top + 12 }}>
        <CircleButton
          icon="arrow-left"
          variant="card"
          accessibilityLabel="返回"
          onPress={() => navigation.goBack()}
        />
        <Text className="text-head font-bold text-ink">预算</Text>
        <Text className="ml-auto text-[12px] text-ink-3">{monthLabel(currentMo)}</Text>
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
          onPressCategory={handlePressCategory}
        />
      </ScrollView>
    </PaperBg>
  );
}
