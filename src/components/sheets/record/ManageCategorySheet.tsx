import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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
      <View style={styles.head}>
        <View style={styles.headLeft}>
          <CatIcon
            name={target.icon}
            color={target.color}
            fill={target.fill}
            size={30}
          />
          <View>
            <Text style={styles.title}>管理「{target.name}」</Text>
            <Text style={styles.subtitle}>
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

      <View style={styles.body}>
        {/* 编辑 & 调序 */}
        <View style={styles.actionRow}>
          <AppPressable
            onPress={() => onEdit(target)}
            style={[styles.actionBtn, styles.actionPrimary]}
            pressedStyle={styles.pressed}>
            <UiIcon name="pen" size={16} color={colors.coral} />
            <Text style={styles.actionPrimaryText}>编辑名称/图标</Text>
          </AppPressable>

          <AppPressable
            disabled={!canMovePrev}
            onPress={() => handleMove('prev')}
            style={[styles.orderBtn, !canMovePrev && styles.disabled]}
            pressedStyle={styles.pressed}>
            <UiIcon name="chevron-left" size={16} color={colors.ink2} />
            <Text style={styles.orderText}>前移</Text>
          </AppPressable>

          <AppPressable
            disabled={!canMoveNext}
            onPress={() => handleMove('next')}
            style={[styles.orderBtn, !canMoveNext && styles.disabled]}
            pressedStyle={styles.pressed}>
            <Text style={styles.orderText}>后移</Text>
            <UiIcon name="chevron-right" size={16} color={colors.ink2} />
          </AppPressable>
        </View>

        {/* 删除前迁移选择 */}
        {relatedCount > 0 ? (
          <View style={styles.migrateBox}>
            <Text style={styles.migrateLabel}>
              删除前将 {relatedCount} 笔历史账单迁移至：
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.migrateRow}>
              {migrateCandidates.map(c => {
                const active = c.key === migrateToKey;
                return (
                  <AppPressable
                    key={c.key}
                    onPress={() => {
                      triggerHaptic('selection');
                      setMigrateToKey(c.key);
                    }}
                    style={[
                      styles.migrateChip,
                      active && styles.migrateChipActive,
                    ]}>
                    <CatIcon
                      name={c.icon}
                      color={c.color}
                      fill={c.fill}
                      size={20}
                    />
                    <Text
                      style={[
                        styles.migrateChipText,
                        active && styles.migrateChipTextActive,
                      ]}>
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
          style={styles.deleteBtn}
          pressedStyle={styles.pressed}>
          <UiIcon name="trash" size={16} color={colors.danger} />
          <Text style={styles.deleteBtnText}>
            {relatedCount > 0 ? '删除并迁移历史账单' : '删除该分类'}
          </Text>
        </AppPressable>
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
    paddingBottom: 12,
  },
  headLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  subtitle: {
    fontSize: 12,
    color: colors.ink3,
    marginTop: 2,
  },
  body: {
    paddingHorizontal: 16,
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
    fontSize: 13,
    fontWeight: '500',
    color: colors.ink2,
  },
  disabled: {
    opacity: 0.35,
  },
  pressed: {
    opacity: 0.85,
  },
  migrateBox: {
    backgroundColor: colors.fillSoft,
    borderRadius: radius.ctrl,
    padding: 12,
    gap: 8,
  },
  migrateLabel: {
    fontSize: 12,
    color: colors.ink2,
  },
  migrateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  migrateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  migrateChipActive: {
    backgroundColor: colors.peachBg,
    borderColor: colors.coral,
  },
  migrateChipText: {
    fontSize: 12,
    color: colors.ink2,
  },
  migrateChipTextActive: {
    color: colors.coral,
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
