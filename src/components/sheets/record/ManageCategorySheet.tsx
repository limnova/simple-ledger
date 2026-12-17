import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLedgerStore } from '../../../store/useLedgerStore';
import { useUiStore } from '../../../store/useUiStore';
import {
  categories,
  colors,
  layout,
  radius,
  type CategoryMeta,
} from '../../../theme/tokens';
import type { RecordType } from '../../../types/ledger';
import { triggerHaptic } from '../../../utils/haptics';
import { getCategoriesForType } from '../../../utils/ledger';
import { CatIcon } from '../../icons/CatIcon';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';
import { BaseSheet } from '../BaseSheet';
import { CategoryMigrationPicker } from './CategoryMigrationPicker';

export interface ManageCategorySheetProps {
  visible: boolean;
  type: RecordType;
  target: CategoryMeta | null;
  onClose: () => void;
  onEdit: (target: CategoryMeta) => void;
  onDeleted: (deletedKey: string, fallbackKey: string) => void;
}

function ManageCategoryContent({
  type,
  target,
  onClose,
  onEdit,
  onDeleted,
}: Omit<ManageCategorySheetProps, 'visible' | 'target'> & {
  target: CategoryMeta;
}) {
  const records = useLedgerStore(s => s.records);
  const customCategories = useLedgerStore(s => s.customCategories);
  const moveCategory = useLedgerStore(s => s.moveCategory);
  const deleteCategory = useLedgerStore(s => s.deleteCategory);
  const showToast = useUiStore(s => s.showToast);

  const builtIn = categories[type];
  const defaultFallbackKey = builtIn[builtIn.length - 1].key;
  const [migrateToKey, setMigrateToKey] = useState<string>(defaultFallbackKey);

  const customList = customCategories[type] ?? [];
  const customIdx = customList.findIndex(item => item.key === target.key);
  const canMovePrev = customIdx > 0;
  const canMoveNext = customIdx >= 0 && customIdx < customList.length - 1;

  const relatedCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < records.length; i++) {
      if (records[i].type === type && records[i].cat === target.key) {
        count += 1;
      }
    }
    return count;
  }, [records, target.key, type]);

  const migrateCandidates = useMemo(
    () =>
      getCategoriesForType(type, customCategories).filter(
        item => item.key !== target.key,
      ),
    [customCategories, target.key, type],
  );

  const handleMove = useCallback(
    (direction: 'prev' | 'next') => {
      triggerHaptic('selection');
      moveCategory(type, target.key, direction);
      showToast(direction === 'prev' ? '已向前移动一位' : '已向后移动一位');
    },
    [moveCategory, showToast, target.key, type],
  );

  const handleDelete = useCallback(() => {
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
  }, [
    builtIn,
    defaultFallbackKey,
    deleteCategory,
    migrateCandidates,
    migrateToKey,
    onDeleted,
    relatedCount,
    showToast,
    target.key,
    target.name,
    type,
  ]);

  return (
    <>
      <BaseSheet.Header
        title={`管理「${target.name}」`}
        subtitle={
          relatedCount > 0 ? `已关联 ${relatedCount} 笔账单` : '暂无关联账单'
        }
        leading={
          <CatIcon
            name={target.icon}
            color={target.color}
            fill={target.fill}
            size={32}
          />
        }
        onClose={onClose}
      />

      <View style={styles.body}>
        <View style={styles.actionRow}>
          <AppPressable
            accessibilityRole="button"
            onPress={() => onEdit(target)}
            style={[styles.actionBtn, styles.actionPrimary]}
            pressedStyle={styles.pressed}>
            <UiIcon name="pen" size={16} color={colors.coral} />
            <Text style={styles.actionPrimaryText}>编辑名称/图标</Text>
          </AppPressable>

          <AppPressable
            accessibilityRole="button"
            disabled={!canMovePrev}
            onPress={() => handleMove('prev')}
            style={[styles.orderBtn, !canMovePrev ? styles.disabled : null]}
            pressedStyle={styles.pressed}>
            <UiIcon name="chevron-left" size={16} color={colors.ink2} />
            <Text style={styles.orderText}>前移</Text>
          </AppPressable>

          <AppPressable
            accessibilityRole="button"
            disabled={!canMoveNext}
            onPress={() => handleMove('next')}
            style={[styles.orderBtn, !canMoveNext ? styles.disabled : null]}
            pressedStyle={styles.pressed}>
            <Text style={styles.orderText}>后移</Text>
            <UiIcon name="chevron-right" size={16} color={colors.ink2} />
          </AppPressable>
        </View>

        {relatedCount > 0 ? (
          <CategoryMigrationPicker
            relatedCount={relatedCount}
            candidates={migrateCandidates}
            selectedKey={migrateToKey}
            onSelect={setMigrateToKey}
          />
        ) : null}

        <AppPressable
          accessibilityRole="button"
          onPress={handleDelete}
          style={styles.deleteBtn}
          pressedStyle={styles.pressed}>
          <UiIcon name="trash" size={16} color={colors.danger} />
          <Text style={styles.deleteBtnText}>
            {relatedCount > 0 ? '删除并迁移历史账单' : '删除该分类'}
          </Text>
        </AppPressable>
      </View>
    </>
  );
}

export function ManageCategorySheet({
  visible,
  type,
  target,
  onClose,
  onEdit,
  onDeleted,
}: ManageCategorySheetProps) {
  return (
    <BaseSheet visible={visible && target !== null} onClose={onClose} zIndex={70}>
      {target ? (
        <ManageCategoryContent
          key={`${type}-${target.key}`}
          type={type}
          target={target}
          onClose={onClose}
          onEdit={onEdit}
          onDeleted={onDeleted}
        />
      ) : null}
    </BaseSheet>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 16,
    gap: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionPrimary: {
    backgroundColor: colors.peachBg,
  },
  actionPrimaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.coral,
  },
  orderBtn: {
    height: layout.buttonHeight,
    paddingHorizontal: 12,
    borderRadius: radius.ctrl,
    backgroundColor: colors.fill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  orderText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  disabled: {
    opacity: 0.35,
  },
  pressed: {
    opacity: 0.85,
  },
  deleteBtn: {
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.dangerBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deleteBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.danger,
  },
});
