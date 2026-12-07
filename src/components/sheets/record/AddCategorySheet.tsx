import React, { useEffect, useState } from 'react';
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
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
import { CAT_ICON_KEYS, CatIcon, type CatIconKey } from '../../icons/CatIcon';
import { AppPressable } from '../../ui/AppPressable';
import { CircleButton } from '../../ui/CircleButton';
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
    <BaseSheet visible={visible} onClose={handleClose} avoidKeyboard zIndex={70}>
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
        <View
          style={[
            styles.previewCircle,
            { backgroundColor: preset.fill, borderColor: preset.color },
          ]}>
          <CatIcon name={icon} color={preset.color} fill={preset.fill} size={28} />
        </View>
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

      {/* 颜色选择 */}
      <Text style={styles.sectionLabel}>选择颜色</Text>
      <View style={styles.colorRow}>
        {categoryColorPresets.map((c, idx) => {
          const active = idx === colorIdx;
          return (
            <AppPressable
              key={c.color}
              onPress={() => {
                triggerHaptic('selection');
                setColorIdx(idx);
              }}
              style={[
                styles.colorRing,
                active && { borderColor: c.color },
              ]}
              pressedStyle={styles.pressedScale}>
              <View style={[styles.colorDot, { backgroundColor: c.color }]} />
            </AppPressable>
          );
        })}
      </View>

      {/* 图标选择（固定高度，避免键盘弹出时面板过高） */}
      <Text style={styles.sectionLabel}>选择图标</Text>
      <ScrollView
        style={styles.iconScroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.iconGrid}>
          {CAT_ICON_KEYS.map(key => {
            const active = key === icon;
            return (
              <AppPressable
                key={key}
                onPress={() => {
                  triggerHaptic('selection');
                  setIcon(key);
                }}
                style={styles.iconCell}
                pressedStyle={styles.pressedScale}>
                <View
                  style={[
                    styles.iconCircle,
                    active && styles.iconCircleActive,
                    active && {
                      backgroundColor: preset.fill,
                      borderColor: preset.color,
                    },
                  ]}>
                  <CatIcon
                    name={key}
                    color={active ? preset.color : colors.ink2}
                    fill={active ? preset.fill : colors.fill}
                    size={26}
                  />
                </View>
              </AppPressable>
            );
          })}
        </View>
      </ScrollView>

      {/* 保存按钮 */}
      <AppPressable
        onPress={handleSave}
        style={styles.saveWrap}
        pressedStyle={styles.savePressed}>
        <LinearGradient
          colors={[colors.peach1, colors.peach2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.saveBtn}>
          <Text style={styles.saveText}>添加分类</Text>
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
    fontSize: 16,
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
  previewCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.ink,
    paddingVertical: 0,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink3,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 14,
  },
  colorRing: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  iconScroll: {
    maxHeight: 112,
    marginHorizontal: 12,
    marginBottom: 12,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  iconCell: {
    width: '16.666%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleActive: {
    borderWidth: 1.5,
  },
  pressedScale: {
    transform: [{ scale: 0.92 }],
  },
  saveWrap: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 4,
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    overflow: 'hidden',
    shadowColor: '#f08150',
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
    color: '#ffffff',
  },
});
