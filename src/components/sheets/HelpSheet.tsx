import React from 'react';
import { Text, View } from 'react-native';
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
    desc: '点首页或流水页的眼睛图标，所有金额立即打码。',
  },
];

export function HelpSheet() {
  const open = useUiStore(s => s.helpSheetOpen);
  const closeHelpSheet = useUiStore(s => s.closeHelpSheet);

  return (
    <BaseSheet visible={open} onClose={closeHelpSheet}>
      <View className="flex-row items-center justify-between px-s4 pt-s1 pb-s2">
        <Text className="text-[16px] font-semibold text-ink">功能手册</Text>
        <CircleButton
          icon="x"
          variant="fill"
          accessibilityLabel="关闭"
          onPress={closeHelpSheet}
        />
      </View>

      <View className="px-s4 pt-s1 pb-s2">
        {HELP_ITEMS.map((item, idx) => (
          <View
            key={item.title}
            className={
              idx === HELP_ITEMS.length - 1
                ? 'flex-row gap-s3 py-s3'
                : 'flex-row gap-s3 py-s3 border-b border-line'
            }>
            <View className="w-9 h-9 rounded-full bg-peach-bg items-center justify-center">
              <UiIcon name={item.icon} size={20} color={colors.coral} />
            </View>
            <View className="flex-1 min-w-0">
              <Text className="text-[14px] font-semibold text-ink">{item.title}</Text>
              <Text className="text-[14px] text-ink-2 leading-[22px] mt-[2px]">
                {item.desc}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </BaseSheet>
  );
}
