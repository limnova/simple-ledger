import React from 'react';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BudgetScreen } from '../screens/BudgetScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { MeScreen } from '../screens/MeScreen';
import { RecordsScreen } from '../screens/RecordsScreen';
import { RecurringScreen } from '../screens/RecurringScreen';
import { ReportsScreen } from '../screens/ReportsScreen';
import { colors } from '../theme/tokens';
import { CustomTabBar } from './CustomTabBar';

export type MainTabParamList = {
  Home: undefined;
  Records: undefined;
  Reports: undefined;
  Me: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  Budget: undefined;
  Recurring: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function renderTabBar(props: BottomTabBarProps) {
  return <CustomTabBar {...props} />;
}

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: '首页' }} />
      <Tab.Screen name="Records" component={RecordsScreen} options={{ title: '流水' }} />
      <Tab.Screen name="Reports" component={ReportsScreen} options={{ title: '报表' }} />
      <Tab.Screen name="Me" component={MeScreen} options={{ title: '我的' }} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="Budget" component={BudgetScreen} />
      <Stack.Screen name="Recurring" component={RecurringScreen} />
    </Stack.Navigator>
  );
}
