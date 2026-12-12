import React, { useEffect, useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useLedgerStore } from '../../../store/useLedgerStore';
import { useUiStore } from '../../../store/useUiStore';
import {
  categoryColorPresets,
  colors,
  layout,
  radius,
  type CategoryMeta,
} from '../../../theme/tokens';
import type { RecordType } from '../../../types/ledger';
import { triggerHaptic } from '../../../utils/haptics';
import { getCategoriesForType } from '../../../utils/ledger';
import { CAT_ICON_KEYS, type CatIconKey } from '../../icons/CatIcon';
import { CategoryBadge } from '../../icons/CategoryBadge';
import { AppPressable } from '../../ui/AppPressable';
import { CircleButton } from '../../ui/CircleButton';
import { CategoryAppearancePicker } from './CategoryAppearancePicker';
import { BaseSheet } from '../BaseSheet';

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

export function AddCategorySheet({
  visible,
  type,
  editingCategory = null,
  onClose,
  onCreated,
  onUpdated,
}: AddCategorySheetProps) {
  const customCategories = useLedgerStore(s => s.customCategories);
  const addCategory = useLedgerStore(s => s.addCategory);
  const updateCategory = useLedgerStore(s => s.updateCategory);
  const showToast = useUiStore(s => s.showToast);

  const [name, setName] = useState('');
  const [colorIdx, setColorIdx] = useState(0);
  const [icon, setIcon] = useState<CatIconKey>(DEFAULT_ICON_BY_TYPE[type]);

  useEffect(() => {
    if (!visible) {
      return;
    }
    if (editingCategory) {
      setName(editingCategory.name);
      const foundIdx = categoryColorPresets.findIndex(
        p => p.color === editingCategory.color,
      );
      setColorIdx(foundIdx >= 0 ? foundIdx : 0);
      setIcon(
        (CAT_ICON_KEYS.includes(editingCategory.icon as CatIconKey)
          ? editingCategory.icon
          : DEFAULT_ICON_BY_TYPE[type]) as CatIconKey,
      );
      return;
    }
    setName('');
    setColorIdx(type === 'expense' ? 0 : 1);
    setIcon(DEFAULT_ICON_BY_TYPE[type]);
  }, [editingCategory, type, visible]);

  const preset = categoryColorPresets[colorIdx] ?? categoryColorPresets[0];

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      triggerHaptic('notificationWarning');
      showToast('请输入分类名称');
      return;
    }

    const existing = getCategoriesForType(type, customCategories);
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
  };

  return (
    <BaseSheet
      visible={visible}
      onClose={handleClose}
      avoidKeyboard
      zIndex={70}
    >
      <View style={styles.head}>
        <Text style={styles.title}>
          {editingCategory
            ? `编辑${type === 'expense' ? '支出' : '收入'}分类`
            : `新增${type === 'expense' ? '支出' : '收入'}分类`}
        </Text>
        <CircleButton
          icon="x"
          variant="fill"
          accessibilityLabel="关闭"
          onPress={handleClose}
        />
      </View>

      {/* 预览图标 + 名称输入 */}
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
      {/* 保存按钮 */}
      <AppPressable
        onPress={handleSave}
        style={styles.saveWrap}
        pressedStyle={styles.savePressed}
      >
        <LinearGradient
          colors={[colors.peach1, colors.peach2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.saveBtn}
        >
          <Text style={styles.saveText}>
            {editingCategory ? '保存修改' : '添加分类'}
          </Text>
        </LinearGradient>
      </AppPressable>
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
    fontSize: 18,
    fontWeight: '600',
    color: colors.ink,
  },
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
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    overflow: 'hidden',
    shadowColor: colors.peach2,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 4,
  },
  savePressed: {
    opacity: 0.9,
  },
  saveBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.card,
  },
});
