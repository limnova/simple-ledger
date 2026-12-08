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
    desc: '点击底部的蜜桃圆钮，选择分类、输入金额；点「再记」可以连续记账。',
  },
  {
    icon: 'pointer',
    title: '管理账单',
    desc: '在流水页点击账单查看详情；左滑可编辑或删除，删除后支持撤销。',
  },
  {
    icon: 'pie',
    title: '收支报表',
    desc: '周报、月报、年报自由切换；点击分类占比可查看对应流水。',
  },
  {
    icon: 'target',
    title: '预算',
    desc: '设置总预算与分类预算，首页横幅会实时提示剩余额度。',
  },
  {
    icon: 'eye',
    title: '金额隐藏',
    desc: '点击首页或流水页的眼睛图标，所有金额立即隐藏。',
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
