import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import {
  categories,
  getCategoriesForType,
} from '../../../domain/categories';
import { useLedgerStore } from '../../../store/useLedgerStore';
import { useUiStore } from '../../../store/useUiStore';
import { colors } from '../../../theme/tokens';
import type { CategoryMeta, RecordType } from '../../../types/ledger';
import { cn } from '../../../utils/cn';
import { triggerHaptic } from '../../../utils/haptics';
import { CatIcon } from '../../icons/CatIcon';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';
import { CircleButton } from '../../ui/CircleButton';
import { BaseSheet } from '../BaseSheet';

export interface ManageCategorySheetProps {
  visible: boolean;
  type: RecordType;
  target: CategoryMeta | null;
  onClose: () => void;
  onEdit: (target: CategoryMeta) => void;
  onDeleted: (deletedKey: string, fallbackKey: string) => void;
}

export function ManageCategorySheet({
  visible,
  type,
  target,
  onClose,
  onEdit,
  onDeleted,
}: ManageCategorySheetProps) {
  const records = useLedgerStore(s => s.records);
  const customCategories = useLedgerStore(s => s.customCategories);
  const moveCategory = useLedgerStore(s => s.moveCategory);
  const deleteCategory = useLedgerStore(s => s.deleteCategory);
  const showToast = useUiStore(s => s.showToast);

  const builtIn = categories[type];
  const defaultFallbackKey = builtIn[builtIn.length - 1].key;
  const [migrateToKey, setMigrateToKey] = useState<string>(defaultFallbackKey);

  useEffect(() => {
    if (visible) {
      setMigrateToKey(defaultFallbackKey);
    }
  }, [defaultFallbackKey, visible, target?.key]);

  const customList = customCategories[type] ?? [];
  const customIdx = target
    ? customList.findIndex(item => item.key === target.key)
    : -1;
  const canMovePrev = customIdx > 0;
  const canMoveNext = customIdx >= 0 && customIdx < customList.length - 1;

  const relatedCount = useMemo(() => {
    if (!target) {
      return 0;
    }
    let count = 0;
    for (let i = 0; i < records.length; i++) {
      if (records[i].type === type && records[i].cat === target.key) {
        count += 1;
      }
    }
    return count;
  }, [records, target, type]);

  const migrateCandidates = useMemo(() => {
    if (!target) {
      return [];
    }
    return getCategoriesForType(type, customCategories).filter(
      item => item.key !== target.key,
    );
  }, [customCategories, target, type]);

  if (!target) {
    return null;
  }

  const handleMove = (direction: 'prev' | 'next') => {
    triggerHaptic('selection');
    moveCategory(type, target.key, direction);
    showToast(direction === 'prev' ? '已向前移动一位' : '已向后移动一位');
  };

  const handleDelete = () => {
    triggerHaptic('notificationSuccess');
    const targetName = target.name;
    const migrateTarget =
      relatedCount > 0 ? migrateToKey || defaultFallbackKey : undefined;
    deleteCategory(type, target.key, migrateTarget);
    onDeleted(target.key, migrateTarget ?? builtIn[0].key);
    if (relatedCount > 0 && migrateTarget) {
      const dest = migrateCandidates.find(c => c.key === migrateTarget);
      showToast(
        `已删除「${targetName}」，${relatedCount} 笔账单已迁至「${dest?.name ?? '其他'}」`,
      );
    } else {
      showToast(`已删除分类「${targetName}」`);
    }
  };

  return (
    <BaseSheet visible={visible} onClose={onClose} zIndex={70}>
      <View className="flex-row items-center justify-between px-s4 pb-s3">
        <View className="flex-row items-center gap-[10px]">
          <CatIcon
            name={target.icon}
            color={target.color}
            fill={target.fill}
            size={30}
          />
          <View>
            <Text className="text-[16px] font-semibold text-ink">
              管理「{target.name}」
            </Text>
            <Text className="text-[12px] text-ink-3 mt-[2px]">
              {relatedCount > 0
                ? `已关联 ${relatedCount} 笔账单`
                : '暂无关联账单'}
            </Text>
          </View>
        </View>
        <CircleButton
          icon="x"
          variant="fill"
          accessibilityLabel="关闭"
          onPress={onClose}
        />
      </View>

      <View className="px-s4 pb-s4 gap-s3">
        {/* 编辑 & 调序 */}
        <View className="flex-row items-center gap-s2">
          <AppPressable
            onPress={() => onEdit(target)}
            className="flex-1 h-btn rounded-ctrl bg-peach-bg flex-row items-center justify-center gap-[6px]"
            pressedClassName="opacity-85">
            <UiIcon name="pen" size={16} color={colors.coral} />
            <Text className="text-[14px] font-semibold text-coral">编辑名称/图标</Text>
          </AppPressable>

          <AppPressable
            disabled={!canMovePrev}
            onPress={() => handleMove('prev')}
            className={cn(
              'h-btn px-s3 rounded-ctrl bg-fill flex-row items-center justify-center gap-[2px]',
              !canMovePrev && 'opacity-35',
            )}
            pressedClassName="opacity-85">
            <UiIcon name="chevron-left" size={16} color={colors.ink2} />
            <Text className="text-[13px] font-medium text-ink-2">前移</Text>
          </AppPressable>

          <AppPressable
            disabled={!canMoveNext}
            onPress={() => handleMove('next')}
            className={cn(
              'h-btn px-s3 rounded-ctrl bg-fill flex-row items-center justify-center gap-[2px]',
              !canMoveNext && 'opacity-35',
            )}
            pressedClassName="opacity-85">
            <Text className="text-[13px] font-medium text-ink-2">后移</Text>
            <UiIcon name="chevron-right" size={16} color={colors.ink2} />
          </AppPressable>
        </View>

        {/* 删除前迁移选择 */}
        {relatedCount > 0 ? (
          <View className="bg-fill-soft rounded-ctrl p-s3 gap-s2">
            <Text className="text-[12px] text-ink-2">
              删除前将 {relatedCount} 笔历史账单迁移至：
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="flex-row items-center gap-s2">
              {migrateCandidates.map(c => {
                const active = c.key === migrateToKey;
                return (
                  <AppPressable
                    key={c.key}
                    onPress={() => {
                      triggerHaptic('selection');
                      setMigrateToKey(c.key);
                    }}
                    className={cn(
                      'flex-row items-center gap-[6px] h-[34px] px-[10px] rounded-pill bg-card border border-line',
                      active && 'bg-peach-bg border-coral',
                    )}
                    pressedClassName="opacity-85">
                    <CatIcon
                      name={c.icon}
                      color={c.color}
                      fill={c.fill}
                      size={20}
                    />
                    <Text
                      className={cn(
                        'text-[12px] text-ink-2',
                        active && 'text-coral',
                      )}>
                      {c.name}
                    </Text>
                  </AppPressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {/* 删除按钮 */}
        <AppPressable
          onPress={handleDelete}
          className="h-btn rounded-ctrl bg-danger-bg flex-row items-center justify-center gap-[6px]"
          pressedClassName="opacity-85">
          <UiIcon name="trash" size={16} color={colors.danger} />
          <Text className="text-[14px] font-semibold text-danger">
            {relatedCount > 0 ? '删除并迁移历史账单' : '删除该分类'}
          </Text>
        </AppPressable>
      </View>
    </BaseSheet>
  );
}
