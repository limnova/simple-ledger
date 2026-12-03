import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/ui/Card';
import { NumText } from '../components/ui/NumText';
import { fmtMoney } from '../utils/format';

interface PlaceholderScreenProps {
  title: string;
  subtitle: string;
}

function PlaceholderScreen({ title, subtitle }: PlaceholderScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-gutter pb-s8 pt-s4">
        <Text className="text-greet font-bold text-ink">{title}</Text>
        <Text className="mt-s1 text-sub text-ink-3">{subtitle}</Text>

        <Card className="mt-s4">
          <Text className="text-sub text-ink-3">简账 · 初始化验证</Text>
          <View className="mt-s3 flex-row items-baseline justify-between">
            <View>
              <Text className="text-sub text-ink-2">本月支出（青绿语义）</Text>
              <NumText className="mt-s1 text-num-lg text-expense">
                ¥{fmtMoney(0)}
              </NumText>
            </View>
            <View className="items-end">
              <Text className="text-sub text-ink-2">本月收入（红橙语义）</Text>
              <NumText className="mt-s1 text-num-lg text-income">
                ¥{fmtMoney(0)}
              </NumText>
            </View>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

export function HomeScreen() {
  return <PlaceholderScreen title="简账" subtitle="首页 · 准备按 design/SPEC.md 开发" />;
}

export function RecordsScreen() {
  return <PlaceholderScreen title="流水" subtitle="按日分组账单与筛选 · 待开发" />;
}

export function ReportsScreen() {
  return <PlaceholderScreen title="报表" subtitle="周 / 月 / 年趋势与分类占比 · 待开发" />;
}

export function MeScreen() {
  return <PlaceholderScreen title="我的" subtitle="热力图、预算设置与 CSV 导出 · 待开发" />;
}

export function BudgetScreen() {
  return <PlaceholderScreen title="预算设置" subtitle="总预算与分类预算子页 · 待开发" />;
}
