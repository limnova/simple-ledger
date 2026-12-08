import React from 'react';
import { Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { catOf } from '../../domain/categories';
import { useDeleteRecordWithUndo } from '../../hooks/useDeleteRecordWithUndo';
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import { colors } from '../../theme/tokens';
import { cn } from '../../utils/cn';
import { dayLabel } from '../../utils/ledger';
import { CatIcon } from '../icons/CatIcon';
import { AppPressable } from '../ui/AppPressable';
import { CircleButton } from '../ui/CircleButton';
import { MoneyText } from '../ui/MoneyText';
import { BaseSheet } from './BaseSheet';

const PRIMARY_SHADOW = {
  shadowColor: '#f08150',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.35,
  shadowRadius: 16,
  elevation: 4,
} as const;

const PRIMARY_GRADIENT = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
} as const;

export function DetailSheet() {
  const records = useLedgerStore(s => s.records);
  const customCategories = useLedgerStore(s => s.customCategories);

  const detailRecordId = useUiStore(s => s.detailRecordId);
  const closeDetailSheet = useUiStore(s => s.closeDetailSheet);
  const openRecordSheet = useUiStore(s => s.openRecordSheet);

  const deleteWithUndo = useDeleteRecordWithUndo();

  const record = detailRecordId
    ? records.find(r => r.id === detailRecordId) ?? null
    : null;

  const cat = record ? catOf(record.type, record.cat, customCategories) : null;
  const isIncome = record?.type === 'income';
  const amountColor = isIncome ? colors.income : colors.expense;

  const handleDelete = () => {
    if (!record) {
      return;
    }
    closeDetailSheet();
    deleteWithUndo(record);
  };

  return (
    <BaseSheet visible={!!record} onClose={closeDetailSheet}>
      {record && cat ? (
        <View>
          <View className="flex-row items-center gap-s3 px-s4 pt-s1 pb-s2">
            <CatIcon name={cat.icon} color={cat.color} fill={cat.fill} size={44} />
            <Text className="text-[16px] font-semibold text-ink">{cat.name}</Text>
            <View className="ml-auto">
              <CircleButton
                icon="x"
                variant="fill"
                accessibilityLabel="关闭"
                onPress={closeDetailSheet}
              />
            </View>
          </View>

          <View className="items-center pt-s3 pb-s1">
            <MoneyText
              cents={record.amount}
              prefix={isIncome ? '+¥' : '-¥'}
              className={cn(
                'text-[32px] leading-[36px]',
                isIncome ? 'text-income' : 'text-expense',
              )}
              maskVariant="lg"
              maskColor={amountColor}
              maskMinHeight={38}
            />
          </View>

          <View className="px-s4">
            <View className="flex-row items-center justify-between gap-s4 py-s3 border-b border-line">
              <Text className="text-[14px] text-ink-3">类型</Text>
              <Text className="text-[14px] font-medium text-ink shrink text-right">
                {isIncome ? '收入' : '支出'}
              </Text>
            </View>
            <View className="flex-row items-center justify-between gap-s4 py-s3 border-b border-line">
              <Text className="text-[14px] text-ink-3">日期</Text>
              <Text className="text-[14px] font-medium text-ink shrink text-right">
                {dayLabel(record.date)}
              </Text>
            </View>
            <View className="flex-row items-center justify-between gap-s4 py-s3">
              <Text className="text-[14px] text-ink-3">备注</Text>
              <Text className="text-[14px] font-medium text-ink shrink text-right">
                {record.note || '—'}
              </Text>
            </View>
          </View>

          <View className="flex-row gap-s2 px-s4 pt-s4 pb-s1">
            <AppPressable
              onPress={handleDelete}
              className="flex-1 h-btn rounded-ctrl bg-danger-bg items-center justify-center"
              pressedClassName="opacity-85">
              <Text className="text-[14px] font-medium text-danger">删除</Text>
            </AppPressable>

            <AppPressable
              onPress={() => openRecordSheet(record, true)}
              className="flex-1 h-btn rounded-ctrl bg-fill items-center justify-center"
              pressedClassName="bg-line-2">
              <Text className="text-[14px] font-medium text-ink">再记一笔</Text>
            </AppPressable>

            <AppPressable
              onPress={() => openRecordSheet(record, false)}
              className="flex-1 h-btn rounded-ctrl overflow-hidden"
              style={PRIMARY_SHADOW}
              pressedClassName="opacity-90">
              <LinearGradient
                colors={[colors.peach1, colors.peach2]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={PRIMARY_GRADIENT}>
                <Text className="text-[14px] font-semibold text-white">编辑</Text>
              </LinearGradient>
            </AppPressable>
          </View>
        </View>
      ) : null}
    </BaseSheet>
  );
}
