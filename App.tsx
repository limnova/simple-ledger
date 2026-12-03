import './global.css';
import React from 'react';
import { LogBox, StatusBar, StyleSheet } from 'react-native';

LogBox.ignoreLogs(['ImageBackground is deprecated']);
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BudgetEditSheet } from './src/components/sheets/BudgetEditSheet';
import { DetailSheet } from './src/components/sheets/DetailSheet';
import { HelpSheet } from './src/components/sheets/HelpSheet';
import { RecordSheet } from './src/components/sheets/RecordSheet';
import { ConfirmModal } from './src/components/ui/ConfirmModal';
import { ToastHost } from './src/components/ui/ToastHost';
import { RootNavigator } from './src/navigation/RootNavigator';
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

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <BottomSheetModalProvider>
          <StatusBar barStyle="dark-content" />
          <NavigationContainer theme={AppNavTheme}>
            <RootNavigator />
          </NavigationContainer>

          {/* 全局底部浮层、确认弹窗与 Toast */}
          <RecordSheet />
          <DetailSheet />
          <BudgetEditSheet />
          <HelpSheet />
          <ConfirmModal />
          <ToastHost />
        </BottomSheetModalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
