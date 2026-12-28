import './global.css';
import React, { useEffect } from 'react';
import { LogBox, StatusBar, StyleSheet, View } from 'react-native';

LogBox.ignoreLogs(['ImageBackground is deprecated']);
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BackupRestoreSheet } from './src/components/sheets/BackupRestoreSheet';
import { BudgetEditSheet } from './src/components/sheets/BudgetEditSheet';
import { DetailSheet } from './src/components/sheets/DetailSheet';
import { HelpSheet } from './src/components/sheets/HelpSheet';
import { RecordSheet } from './src/components/sheets/RecordSheet';
import { RecurringRuleSheet } from './src/components/sheets/RecurringRuleSheet';
import { AppErrorBoundary } from './src/components/ui/AppErrorBoundary';
import { ConfirmModal } from './src/components/ui/ConfirmModal';
import { ToastHost } from './src/components/ui/ToastHost';
import { useTodayKey } from './src/hooks/useTodayKey';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useLedgerStore } from './src/store/useLedgerStore';
import { useUiStore } from './src/store/useUiStore';
import { colors } from './src/theme/tokens';

const AppNavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.card,
    text: colors.ink,
    border: colors.line,
    primary: colors.coral,
  },
};

function RecurringSyncEffect() {
  const { today } = useTodayKey();
  const syncRecurringRecords = useLedgerStore(s => s.syncRecurringRecords);
  const showToast = useUiStore(s => s.showToast);

  useEffect(() => {
    const added = syncRecurringRecords(today);
    if (added > 0) {
      showToast(`已自动记入 ${added} 笔固定账单`);
    }
  }, [showToast, syncRecurringRecords, today]);

  return null;
}

function AppContent() {
  const hasHydrated = useLedgerStore(s => s.hasHydrated);

  if (!hasHydrated) {
    return <View style={styles.hydrationPlaceholder} />;
  }

  return (
    <>
      <RecurringSyncEffect />
      <NavigationContainer theme={AppNavTheme}>
        <RootNavigator />
      </NavigationContainer>

      {/* 全局底部浮层、确认弹窗与 Toast */}
      <RecordSheet />
      <RecurringRuleSheet />
      <DetailSheet />
      <BudgetEditSheet />
      <BackupRestoreSheet />
      <HelpSheet />
      <ConfirmModal />
      <ToastHost />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AppErrorBoundary>
          <BottomSheetModalProvider>
            <StatusBar barStyle="dark-content" />
            <AppContent />
          </BottomSheetModalProvider>
        </AppErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  hydrationPlaceholder: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
