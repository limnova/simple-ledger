import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CategoryBadge } from '../../components/icons/CategoryBadge';
import { UiIcon } from '../../components/icons/UiIcon';
import { AppPressable } from '../../components/ui/AppPressable';
import { Card } from '../../components/ui/Card';
import { useUiStore } from '../../store/useUiStore';
import { colors, iconPalettes, textStyles } from '../../theme/tokens';

interface MenuProps {
  onBudget: () => void;
  onExport: () => void;
}

function LedgerMenuInner({ onBudget, onExport }: MenuProps) {
  const openHelpSheet = useUiStore(state => state.openHelpSheet);
  const openBackupSheet = useUiStore(state => state.openBackupSheet);
  const showToast = useUiStore(state => state.showToast);

  const handleAbout = useCallback(() => {
    showToast('简账 v1.0 · 数据仅保存在本机', { duration: 3600 });
  }, [showToast]);

  return (
    <>
      <Text style={styles.groupTitle}>账本管理</Text>
      <Card style={styles.menuCard}>
        <MenuItem
          icon="target"
          iconColor={iconPalettes.blue.color}
          iconFill={iconPalettes.blue.fill}
          title="预算设置"
          subtitle="总预算与分类预算"
          onPress={onBudget}
        />
        <MenuItem
          icon="backup"
          iconColor={iconPalettes.purple.color}
          iconFill={iconPalettes.purple.fill}
          title="备份与恢复"
          subtitle="保存账本或从本地文件恢复"
          onPress={openBackupSheet}
        />
        <MenuItem
          icon="export"
          iconColor={iconPalettes.mint.color}
          iconFill={iconPalettes.mint.fill}
          title="导出账单 CSV"
          subtitle="可用 Excel / WPS 打开"
          isLast
          onPress={onExport}
        />
      </Card>
      <Text style={styles.groupTitle}>帮助与关于</Text>
      <Card style={styles.menuCard}>
        <MenuItem
          icon="manual"
          iconColor={iconPalettes.teal.color}
          iconFill={iconPalettes.teal.fill}
          title="功能手册"
          subtitle="记账、管理流水与隐藏金额"
          onPress={openHelpSheet}
        />
        <MenuItem
          icon="medal"
          iconColor={iconPalettes.amber.color}
          iconFill={iconPalettes.amber.fill}
          title="关于简账"
          subtitle="版本与本地存储说明"
          isLast
          onPress={handleAbout}
        />
      </Card>
    </>
  );
}

export const LedgerMenu = React.memo(LedgerMenuInner);
LedgerMenu.displayName = 'LedgerMenu';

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
  groupTitle: { ...textStyles.label, marginHorizontal: 20, marginTop: 20 },
  menuCard: {
    marginHorizontal: 16,
    marginTop: 8,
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
});
