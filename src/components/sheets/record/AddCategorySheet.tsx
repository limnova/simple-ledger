import React, { useCallback, useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';
import { useLedgerStore } from '../../../store/useLedgerStore';
import { useUiStore } from '../../../store/useUiStore';
import {
  categoryColorPresets,
  colors,
  radius,
  type CategoryMeta,
} from '../../../theme/tokens';
import type { RecordType } from '../../../types/ledger';
import { triggerHaptic } from '../../../utils/haptics';
import { getCategoriesForType } from '../../../utils/ledger';
import { CAT_ICON_KEYS, type CatIconKey } from '../../icons/CatIcon';
import { CategoryBadge } from '../../icons/CategoryBadge';
import { GradientButton } from '../../ui/GradientButton';
import { BaseSheet } from '../BaseSheet';
import { CategoryAppearancePicker } from './CategoryAppearancePicker';

export interface AddCategorySheetProps {
  visible: boolean;
  type: RecordType;
  editingCategory?: CategoryMeta | null;
  onClose: () => void;
  onCreated: (created: CategoryMeta) => void;
  onUpdated?: (updated: CategoryMeta) => void;
}

const DEFAULT_ICON_BY_TYPE: Record<RecordType, CatIconKey> = {
  expense: 'food',
  income: 'wallet',
};

function resolveInitialColorIdx(
  type: RecordType,
  editingCategory: CategoryMeta | null,
): number {
  if (!editingCategory) {
    return type === 'expense' ? 0 : 1;
  }
  const foundIdx = categoryColorPresets.findIndex(
    p => p.color === editingCategory.color,
  );
  return foundIdx >= 0 ? foundIdx : 0;
}

function resolveInitialIcon(
  type: RecordType,
  editingCategory: CategoryMeta | null,
): CatIconKey {
  if (
    editingCategory &&
    CAT_ICON_KEYS.includes(editingCategory.icon as CatIconKey)
  ) {
    return editingCategory.icon as CatIconKey;
  }
  return DEFAULT_ICON_BY_TYPE[type];
}

function AddCategoryContent({
  type,
  editingCategory = null,
  onClose,
  onCreated,
  onUpdated,
}: Omit<AddCategorySheetProps, 'visible'>) {
  const addCategory = useLedgerStore(s => s.addCategory);
  const updateCategory = useLedgerStore(s => s.updateCategory);
  const showToast = useUiStore(s => s.showToast);

  const [name, setName] = useState(() => editingCategory?.name ?? '');
  const [colorIdx, setColorIdx] = useState(() =>
    resolveInitialColorIdx(type, editingCategory),
  );
  const [icon, setIcon] = useState<CatIconKey>(() =>
    resolveInitialIcon(type, editingCategory),
  );

  const preset = categoryColorPresets[colorIdx] ?? categoryColorPresets[0];

  const handleSave = useCallback(() => {
    const trimmed = name.trim();
    if (!trimmed) {
      triggerHaptic('notificationWarning');
      showToast('请输入分类名称');
      return;
    }

    const existing = getCategoriesForType(
      type,
      useLedgerStore.getState().customCategories,
    );
    if (
      existing.some(
        c => c.name === trimmed && c.key !== editingCategory?.key,
      )
    ) {
      triggerHaptic('notificationWarning');
      showToast(`已有「${trimmed}」分类`);
      return;
    }

    triggerHaptic('notificationSuccess');
    if (editingCategory) {
      const updated: CategoryMeta = {
        ...editingCategory,
        name: trimmed,
        icon,
        color: preset.color,
        fill: preset.fill,
      };
      updateCategory(type, editingCategory.key, {
        name: trimmed,
        icon,
        color: preset.color,
        fill: preset.fill,
      });
      Keyboard.dismiss();
      onUpdated?.(updated);
      showToast(`已更新分类「${trimmed}」`);
      return;
    }

    const created = addCategory(type, {
      name: trimmed,
      icon,
      color: preset.color,
      fill: preset.fill,
    });
    Keyboard.dismiss();
    onCreated(created);
    showToast(`已添加「${created.name}」· 长按可管理`);
  }, [
    addCategory,
    editingCategory,
    icon,
    name,
    onCreated,
    onUpdated,
    preset.color,
    preset.fill,
    showToast,
    type,
    updateCategory,
  ]);

  const typeLabel = type === 'expense' ? '支出' : '收入';

  return (
    <>
      <BaseSheet.Header
        title={editingCategory ? `编辑${typeLabel}分类` : `新增${typeLabel}分类`}
        onClose={onClose}
      />

      <View style={styles.inputRow}>
        <CategoryBadge name={icon} color={preset.color} fill={preset.fill} />
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="输入分类名称（最多 6 字）"
          placeholderTextColor={colors.ink3}
          maxLength={6}
          returnKeyType="done"
          onSubmitEditing={handleSave}
          style={styles.nameInput}
        />
      </View>

      <CategoryAppearancePicker
        colorIdx={colorIdx}
        icon={icon}
        onColorChange={setColorIdx}
        onIconChange={setIcon}
      />

      <GradientButton
        label={editingCategory ? '保存修改' : '添加分类'}
        onPress={handleSave}
        style={styles.saveWrap}
        textStyle={styles.saveText}
      />
    </>
  );
}

export function AddCategorySheet({
  visible,
  type,
  editingCategory = null,
  onClose,
  onCreated,
  onUpdated,
}: AddCategorySheetProps) {
  const handleClose = useCallback(() => {
    Keyboard.dismiss();
    onClose();
  }, [onClose]);

  return (
    <BaseSheet visible={visible} onClose={handleClose} avoidKeyboard zIndex={70}>
      <AddCategoryContent
        key={`${type}-${editingCategory?.key ?? 'new'}`}
        type={type}
        editingCategory={editingCategory}
        onClose={handleClose}
        onCreated={onCreated}
        onUpdated={onUpdated}
      />
    </BaseSheet>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 12,
    paddingHorizontal: 12,
    height: 56,
    backgroundColor: colors.bg,
    borderRadius: radius.ctrl,
  },
  nameInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: colors.ink,
    paddingVertical: 0,
  },
  saveWrap: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 4,
  },
  saveText: {
    fontSize: 14,
  },
});
