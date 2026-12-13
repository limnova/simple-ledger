import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useUiStore } from '../../store/useUiStore';
import { colors } from '../../theme/tokens';
import { UiIcon, type UiIconName } from '../icons/UiIcon';
import { CircleButton } from '../ui/CircleButton';
import { BaseSheet } from './BaseSheet';

const HELP_ITEMS: Array<{ icon: UiIconName; title: string; desc: string }> = [
  {
    icon: 'plus',
    title: '记一笔',
    desc: '点底部蜜桃圆钮，选分类、输金额，「再记」可连续记账。',
  },
  {
    icon: 'pointer',
    title: '管理账单',
    desc: '流水页点账单看详情；左滑露出编辑 / 删除，删除后可撤销。',
  },
  {
    icon: 'pie',
    title: '收支报表',
    desc: '周报 / 月报 / 年报随意切换，点分类占比可钻取到流水。',
  },
  {
    icon: 'target',
    title: '预算',
    desc: '设置总预算与分类预算，首页横幅实时提示剩余额度。',
  },
  {
    icon: 'eye',
    title: '金额隐藏',
    desc: '点首页、流水或报表右上角的眼睛，隐藏或显示金额。',
  },
];

export function HelpSheet() {
  const open = useUiStore(s => s.helpSheetOpen);
  const closeHelpSheet = useUiStore(s => s.closeHelpSheet);

  return (
    <BaseSheet visible={open} onClose={closeHelpSheet}>
      <View style={styles.head}>
        <Text style={styles.title}>功能手册</Text>
        <CircleButton
          icon="x"
          variant="fill"
          accessibilityLabel="关闭"
          onPress={closeHelpSheet}
        />
      </View>

      <View style={styles.list}>
        {HELP_ITEMS.map((item, idx) => (
          <View
            key={item.title}
            style={[
              styles.item,
              idx === HELP_ITEMS.length - 1 && styles.itemLast,
            ]}>
            <View style={styles.badge}>
              <UiIcon name={item.icon} size={20} color={colors.coral} />
            </View>
            <View style={styles.body}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemDesc}>{item.desc}</Text>
            </View>
          </View>
        ))}
      </View>
    </BaseSheet>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  item: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  itemLast: {
    borderBottomWidth: 0,
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.peachBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  itemDesc: {
    fontSize: 14,
    color: colors.ink2,
    lineHeight: 22,
    marginTop: 2,
  },
});
