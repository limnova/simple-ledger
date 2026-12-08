import React, { useCallback } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CatIcon } from '../components/icons/CatIcon';
import { UiIcon } from '../components/icons/UiIcon';
import { AppPressable } from '../components/ui/AppPressable';
import { Card } from '../components/ui/Card';
import { MoneyText } from '../components/ui/MoneyText';
import { NumText } from '../components/ui/NumText';
import { PaperBg } from '../components/ui/PaperBg';
import { useTodayKey } from '../hooks/useTodayKey';
import type { MainTabParamList, RootStackParamList } from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, layout, shadows } from '../theme/tokens';
import { exportRecordsCsv } from '../utils/exportData';
import type { YearMonth } from '../utils/ledger';
import { ActivityHeatmapCard } from './me/ActivityHeatmapCard';
import { useMeStats } from './me/useMeStats';

type MeNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Me'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function MeScreen() {
  const navigation = useNavigation<MeNavProp>();
  const insets = useSafeAreaInsets();
  const { today } = useTodayKey();

  const records = useLedgerStore(s => s.records);
  const customCategories = useLedgerStore(s => s.customCategories);

  const drillToRecords = useUiStore(s => s.drillToRecords);
  const openHelpSheet = useUiStore(s => s.openHelpSheet);
  const openBackupSheet = useUiStore(s => s.openBackupSheet);
  const showToast = useUiStore(s => s.showToast);

  const { daysCount, monthsCount, totalOut, heatmapCols } = useMeStats(
    records,
    today,
  );

  const handleSelectHeatMonth = useCallback(
    (mo: YearMonth) => {
      drillToRecords('all', null, mo);
      navigation.navigate('Records');
    },
    [drillToRecords, navigation],
  );

  const handleExportCSV = useCallback(async () => {
    if (records.length === 0) {
      showToast('暂无账单可导出');
      return;
    }

    try {
      await exportRecordsCsv(records, customCategories, today);
      showToast(`已导出 ${records.length} 笔账单`);
    } catch {
      showToast('导出失败，请稍后重试');
    }
  }, [customCategories, records, showToast, today]);

  return (
    <PaperBg>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: layout.tabbarHeight + insets.bottom + 32,
        }}>
        {/* 头部 */}
        <View className="flex-row items-center gap-s3 px-s4 pb-s2">
          <View
            className="w-12 h-12 rounded-full bg-card items-center justify-center"
            style={shadows.card}>
            <CatIcon name="manual" color="#e2653a" fill="#ffd9c4" size={32} />
          </View>
          <View>
            <Text className="text-[18px] leading-6 font-bold text-ink">简账用户</Text>
            <Text className="text-[12px] text-ink-3 mt-[2px]">
              已坚持记账 {daysCount} 天
            </Text>
          </View>
        </View>

        {/* 三项统计 */}
        <View className="flex-row mx-s4 mt-s3 bg-card rounded-card py-s4" style={shadows.card}>
          <View className="flex-1 items-center justify-center">
            <NumText className="text-num-tile text-ink">{records.length}</NumText>
            <Text className="text-[12px] text-ink-3 mt-[2px]">累计笔数</Text>
          </View>
          <View className="flex-1 items-center justify-center border-l border-line">
            <NumText className="text-num-tile text-ink">{monthsCount}</NumText>
            <Text className="text-[12px] text-ink-3 mt-[2px]">记账月份</Text>
          </View>
          <View className="flex-1 items-center justify-center border-l border-line">
            <MoneyText
              cents={totalOut}
              short
              prefix="¥"
              className="text-num-tile text-ink"
              maskColor={colors.ink}
              maskMinHeight={24}
            />
            <Text className="text-[12px] text-ink-3 mt-[2px]">累计支出</Text>
          </View>
        </View>

        {/* 12 周记账热力图 */}
        <ActivityHeatmapCard
          heatmapCols={heatmapCols}
          onSelectMonth={handleSelectHeatMonth}
        />

        {/* 菜单列表 */}
        <Card className="mx-s4 mt-s3 py-s1 px-s4">
          <MenuItem
            icon="target"
            iconColor="#4a7de0"
            iconFill="#cfe0ff"
            title="预算设置"
            subtitle="总预算与分类预算"
            onPress={() => navigation.navigate('Budget')}
          />
          <MenuItem
            icon="book"
            iconColor="#8d5ae0"
            iconFill="#e2d1fb"
            title="备份与恢复"
            subtitle="JSON 全量备份（含账单、预算与分类）"
            onPress={openBackupSheet}
          />
          <MenuItem
            icon="export"
            iconColor="#3fa45b"
            iconFill="#cdefd1"
            title="导出账单 CSV"
            subtitle="可用 Excel / WPS 打开"
            onPress={handleExportCSV}
          />
          <MenuItem
            icon="manual"
            iconColor="#2aa79b"
            iconFill="#c6ece5"
            title="功能手册"
            subtitle="记账、左滑管理与隐私打码说明"
            onPress={openHelpSheet}
          />
          <MenuItem
            icon="medal"
            iconColor="#e9932f"
            iconFill="#ffe0c2"
            title="关于简账"
            subtitle="版本与本地存储说明"
            isLast
            onPress={() =>
              showToast('简账 v1.0 · 数据仅保存在本机', {
                duration: 3600,
              })
            }
          />
        </Card>

        <Text className="text-center text-[11px] text-ink-3 mt-s4 mb-s2 tracking-[1px]">
          简账 · 让每一笔都心中有数
        </Text>
      </ScrollView>
    </PaperBg>
  );
}

interface MenuItemProps {
  icon: string;
  iconColor: string;
  iconFill: string;
  title: string;
  subtitle: string;
  isLast?: boolean;
  onPress: () => void;
}

function MenuItem({
  icon,
  iconColor,
  iconFill,
  title,
  subtitle,
  isLast = false,
  onPress,
}: MenuItemProps) {
  return (
    <AppPressable
      onPress={onPress}
      className={
        isLast
          ? 'flex-row items-center gap-s3 py-s3'
          : 'flex-row items-center gap-s3 py-s3 border-b border-line'
      }
      pressedClassName="bg-fill-soft">
      <CatIcon name={icon} color={iconColor} fill={iconFill} size={32} />
      <View className="flex-1 min-w-0">
        <Text className="text-[14px] font-medium text-ink leading-5">{title}</Text>
        <Text className="text-[12px] text-ink-3 mt-[2px]">{subtitle}</Text>
      </View>
      <UiIcon name="chevron-right" size={16} color={colors.ink3} />
    </AppPressable>
  );
}
