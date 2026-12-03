import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors, layout } from '../theme/tokens';
import {
  BudgetScreen,
  HomeScreen,
  MeScreen,
  RecordsScreen,
  ReportsScreen,
} from '../screens/Placeholders';

export type MainTabParamList = {
  Home: undefined;
  Records: undefined;
  Reports: undefined;
  Me: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  Budget: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.coral,
        tabBarInactiveTintColor: colors.ink2,
        tabBarStyle: {
          height: layout.tabbarHeight,
          backgroundColor: 'rgba(255, 255, 255, 0.94)',
          borderTopColor: colors.line,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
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
    </Stack.Navigator>
  );
}
