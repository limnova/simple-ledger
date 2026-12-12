import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LedgerAvatar } from '../components/icons/LedgerAvatar';
import { CategoryBadge } from '../components/icons/CategoryBadge';
import { UiIcon } from '../components/icons/UiIcon';
import { AppPressable } from '../components/ui/AppPressable';
import { Card } from '../components/ui/Card';
import { MoneyText } from '../components/ui/MoneyText';
import { NumText } from '../components/ui/NumText';
import { PaperBg } from '../components/ui/PaperBg';
import { useTodayKey } from '../hooks/useTodayKey';
import type {
  MainTabParamList,
  RootStackParamList,
} from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, layout, radius, shadows, textStyles } from '../theme/tokens';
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
    <PaperBg style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: layout.tabbarHeight + insets.bottom + 32,
        }}
      >
        {/* 头部 */}
        <View style={styles.meHead}>
          <LedgerAvatar size={layout.avatarSize} />
          <View>
            <Text style={styles.meName}>简账用户</Text>
            <Text style={styles.meSub}>
              {daysCount ? (
                <>
                  已记账 <NumText style={styles.days}>{daysCount}</NumText> 天
                </>
              ) : (
                '从今天开始记账'
              )}
            </Text>
          </View>
        </View>

        {/* 三项统计 */}
        <View style={[styles.meStats, shadows.card]}>
          <View style={styles.statItem}>
            <NumText style={styles.statVal}>{records.length}</NumText>
            <Text style={styles.statLabel}>累计笔数</Text>
          </View>
          <View style={[styles.statItem, styles.statBorder]}>
            <NumText style={styles.statVal}>{monthsCount}</NumText>
            <Text style={styles.statLabel}>记账月份</Text>
          </View>
          <View style={[styles.statItem, styles.statBorder]}>
            <MoneyText
              cents={totalOut}
              short
              prefix="¥"
              style={[styles.statVal, styles.expense]}
              maskColor={colors.expense}
              maskMinHeight={28}
            />
            <Text style={styles.statLabel}>累计支出</Text>
          </View>
        </View>

        {/* 12 周记账热力图 */}
        <ActivityHeatmapCard
          heatmapCols={heatmapCols}
          onSelectMonth={handleSelectHeatMonth}
        />

        {/* 菜单列表 */}
        <Card style={styles.menuCard}>
          <MenuItem
            icon="target"
            iconColor="#4a7de0"
            iconFill="#cfe0ff"
            title="预算设置"
            subtitle="总预算与分类预算"
            onPress={() => navigation.navigate('Budget')}
          />
          <MenuItem
            icon="backup"
            iconColor="#8d5ae0"
            iconFill="#e2d1fb"
            title="备份与恢复"
            subtitle="备份账单、预算和分类到本地文件"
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
            subtitle="记账、管理流水与隐藏金额"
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

        <Text style={styles.footCaption}>简账 · 让每一笔都心中有数</Text>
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
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.menuItem, isLast && styles.menuItemLast]}
      pressedStyle={styles.menuItemPressed}
    >
      <CategoryBadge name={icon} color={iconColor} fill={iconFill} />
      <View style={styles.menuTextWrap}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>
      <UiIcon name="chevron-right" size={20} color={colors.ink3} />
    </AppPressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  meHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  meName: textStyles.pageTitle,
  days: { fontSize: 14, color: colors.coralDeep },
  expense: { color: colors.expense },
  meSub: { ...textStyles.label, fontWeight: '400', marginTop: 4 },
  meStats: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    paddingVertical: 16,
  },
  statItem: {
    flex: 1,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statBorder: {
    borderLeftWidth: 1,
    borderLeftColor: colors.line,
  },
  statVal: {
    fontSize: 24,
    lineHeight: 28,
    color: colors.ink,
  },
  statLabel: { ...textStyles.label, fontWeight: '400', marginTop: 4 },
  menuCard: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemPressed: {
    backgroundColor: colors.fillSoft,
  },
  menuTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  menuTitle: { ...textStyles.cardTitle, fontWeight: '500' },
  menuSubtitle: { ...textStyles.caption, marginTop: 4 },
  footCaption: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.ink3,
    marginTop: 16,
    marginBottom: 8,
    letterSpacing: 1,
  },
});
