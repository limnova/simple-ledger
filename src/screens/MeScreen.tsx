import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CachesDirectoryPath, writeFile } from '@dr.pogodin/react-native-fs';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Share from 'react-native-share';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CatIcon } from '../components/icons/CatIcon';
import { UiIcon } from '../components/icons/UiIcon';
import { AppPressable } from '../components/ui/AppPressable';
import { Card } from '../components/ui/Card';
import { MoneyText } from '../components/ui/MoneyText';
import { NumText } from '../components/ui/NumText';
import { PaperBg } from '../components/ui/PaperBg';
import type { MainTabParamList, RootStackParamList } from '../navigation/RootNavigator';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, heatmapLevel, layout, radius, shadows } from '../theme/tokens';
import {
  addDaysStr,
  catOf,
  currentMonth,
  mondayOfStr,
  sumByType,
  todayStr,
} from '../utils/ledger';

type MeNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Me'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface HeatCellData {
  date: string;
  count: number;
  isFuture: boolean;
}

export function MeScreen() {
  const navigation = useNavigation<MeNavProp>();
  const insets = useSafeAreaInsets();

  const records = useLedgerStore(s => s.records);
  const customCategories = useLedgerStore(s => s.customCategories);
  const resetToSeed = useLedgerStore(s => s.resetToSeed);
  const clearAll = useLedgerStore(s => s.clearAll);

  const drillToRecords = useUiStore(s => s.drillToRecords);
  const setRecordsMonth = useUiStore(s => s.setRecordsMonth);
  const openHelpSheet = useUiStore(s => s.openHelpSheet);
  const showConfirm = useUiStore(s => s.showConfirm);
  const showToast = useUiStore(s => s.showToast);

  const today = todayStr();

  const { daysCount, monthsCount, totalOut, heatmapCols } = useMemo(() => {
    const daySet = new Set<string>();
    const monthSet = new Set<string>();
    const counts = new Map<string, number>();

    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      daySet.add(r.date);
      monthSet.add(r.date.slice(0, 7));
      counts.set(r.date, (counts.get(r.date) ?? 0) + 1);
    }

    const mon = mondayOfStr(today);
    const start = addDaysStr(mon, -11 * 7);
    const cols: HeatCellData[][] = [];

    for (let w = 0; w < 12; w++) {
      const col: HeatCellData[] = [];
      for (let d = 0; d < 7; d++) {
        const ds = addDaysStr(start, w * 7 + d);
        col.push({
          date: ds,
          count: counts.get(ds) ?? 0,
          isFuture: ds > today,
        });
      }
      cols.push(col);
    }

    return {
      daysCount: daySet.size,
      monthsCount: monthSet.size,
      totalOut: sumByType(records, 'expense'),
      heatmapCols: cols,
    };
  }, [records, today]);

  const handleExportCSV = async () => {
    if (records.length === 0) {
      showToast('暂无账单可导出');
      return;
    }

    try {
      const rows: string[][] = [['日期', '类型', '分类', '金额(元)', '备注']];
      [...records]
        .sort((a, b) => a.date.localeCompare(b.date) || a.ts - b.ts)
        .forEach(r => {
          rows.push([
            r.date,
            r.type === 'expense' ? '支出' : '收入',
            catOf(r.type, r.cat, customCategories).name,
            (r.amount / 100).toFixed(2),
            r.note || '',
          ]);
        });

      const csv =
        '\uFEFF' +
        rows
          .map(row =>
            row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','),
          )
          .join('\r\n');

      const filename = `简账账单_${today}.csv`;
      const path = `${CachesDirectoryPath}/${filename}`;
      await writeFile(path, csv, 'utf8');

      await Share.open({
        title: '导出简账账单',
        url: `file://${path}`,
        type: 'text/csv',
        filename,
        failOnCancel: false,
      });
      showToast(`已导出 ${records.length} 笔账单`);
    } catch {
      showToast('导出失败，请稍后重试');
    }
  };

  const handleReseed = () => {
    showConfirm({
      title: '恢复示例数据',
      text: '将丢弃当前所有账单与预算，恢复为演示数据。确定继续吗？',
      confirmLabel: '确认恢复',
      onConfirm: () => {
        resetToSeed();
        setRecordsMonth(currentMonth());
        showToast('已恢复示例数据');
      },
    });
  };

  const handleClearAll = () => {
    showConfirm({
      title: '清空所有数据',
      text: '将永久删除全部账单与预算设置，此操作无法撤销。确定清空吗？',
      confirmLabel: '确认清空',
      onConfirm: () => {
        clearAll();
        showToast('已清空，从第一笔开始吧');
      },
    });
  };

  return (
    <PaperBg style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: layout.tabbarHeight + insets.bottom + 32,
        }}>
        {/* 头部 */}
        <View style={styles.meHead}>
          <View style={[styles.avatar, shadows.card]}>
            <CatIcon name="manual" color="#e2653a" fill="#ffd9c4" size={32} />
          </View>
          <View>
            <Text style={styles.meName}>简账用户</Text>
            <Text style={styles.meSub}>已坚持记账 {daysCount} 天</Text>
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
              style={styles.statVal}
              maskColor={colors.ink}
              maskMinHeight={24}
            />
            <Text style={styles.statLabel}>累计支出</Text>
          </View>
        </View>

        {/* 12 周记账热力图 */}
        <Card style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>记账热力</Text>
            <Text style={styles.cardSub}>近 12 周 · 点按跳转月份</Text>
          </View>

          <View style={styles.heatGrid}>
            {heatmapCols.map((col, wIdx) => (
              <View key={wIdx} style={styles.heatCol}>
                {col.map(cell => {
                  if (cell.isFuture) {
                    return <View key={cell.date} style={styles.heatCellFuture} />;
                  }
                  const lv = heatmapLevel(cell.count);
                  return (
                    <AppPressable
                      key={cell.date}
                      accessibilityLabel={`${cell.date} ${cell.count} 笔`}
                      onPress={() => {
                        const [y, m] = cell.date.split('-').map(Number);
                        drillToRecords('all', null, { y, m });
                        navigation.navigate('Records');
                      }}
                      style={[
                        styles.heatCell,
                        { backgroundColor: colors.heatmap[lv] },
                      ]}
                      pressedStyle={{ transform: [{ scale: 0.86 }] }}
                    />
                  );
                })}
              </View>
            ))}
          </View>

          <View style={styles.heatLegend}>
            <Text style={styles.legendText}>少</Text>
            {colors.heatmap.map((bg, i) => (
              <View
                key={i}
                style={[styles.legendSwatch, { backgroundColor: bg }]}
              />
            ))}
            <Text style={styles.legendText}>多</Text>
          </View>
        </Card>

        {/* 菜单列表（安全排序，危险项置底） */}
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
            onPress={() =>
              showToast('简账 v0.3 · 设计规范 v3 · 数据仅保存在本机', {
                duration: 3600,
              })
            }
          />
          <MenuItem
            icon="wallet"
            iconColor="#2aa79b"
            iconFill="#c6ece5"
            title="恢复示例数据"
            subtitle="重置为演示账单"
            onPress={handleReseed}
          />
          <MenuItem
            icon="parcel"
            iconColor="#e5484d"
            iconFill="#ffd2d3"
            title="清空所有数据"
            subtitle="删除全部账单与预算"
            danger
            isLast
            onPress={handleClearAll}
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
  danger?: boolean;
  isLast?: boolean;
  onPress: () => void;
}

function MenuItem({
  icon,
  iconColor,
  iconFill,
  title,
  subtitle,
  danger = false,
  isLast = false,
  onPress,
}: MenuItemProps) {
  return (
    <AppPressable
      onPress={onPress}
      style={[styles.menuItem, isLast && styles.menuItemLast]}
      pressedStyle={styles.menuItemPressed}>
      <CatIcon name={icon} color={iconColor} fill={iconFill} size={32} />
      <View style={styles.menuTextWrap}>
        <Text style={[styles.menuTitle, danger && styles.menuTitleDanger]}>
          {title}
        </Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>
      <UiIcon name="chevron-right" size={16} color={colors.ink3} />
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
    paddingBottom: 8,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
    lineHeight: 24,
  },
  meSub: {
    fontSize: 12,
    color: colors.ink3,
    marginTop: 2,
  },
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  statBorder: {
    borderLeftWidth: 1,
    borderLeftColor: colors.line,
  },
  statVal: {
    fontSize: 20,
    lineHeight: 24,
    color: colors.ink,
  },
  statLabel: {
    fontSize: 12,
    color: colors.ink3,
    marginTop: 2,
  },
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  cardSub: {
    fontSize: 12,
    color: colors.ink3,
  },
  heatGrid: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 12,
  },
  heatCol: {
    flex: 1,
    gap: 5,
  },
  heatCell: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 5,
  },
  heatCellFuture: {
    width: '100%',
    aspectRatio: 1,
    opacity: 0,
  },
  heatLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 12,
  },
  legendText: {
    fontSize: 11,
    color: colors.ink3,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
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
  menuTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
    lineHeight: 20,
  },
  menuTitleDanger: {
    color: colors.danger,
  },
  menuSubtitle: {
    fontSize: 12,
    color: colors.ink3,
    marginTop: 2,
  },
  footCaption: {
    textAlign: 'center',
    fontSize: 11,
    color: colors.ink3,
    marginTop: 16,
    marginBottom: 8,
    letterSpacing: 1,
  },
});
