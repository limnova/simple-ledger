import React, { useEffect, useState } from 'react';
import { Keyboard, ScrollView, Text, TextInput, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  categoryColorPresets,
  getCategoriesForType,
} from '../../../domain/categories';
import { useLedgerStore } from '../../../store/useLedgerStore';
import { useUiStore } from '../../../store/useUiStore';
import { colors } from '../../../theme/tokens';
import type { CategoryMeta, RecordType } from '../../../types/ledger';
import { triggerHaptic } from '../../../utils/haptics';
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

const SAVE_SHADOW = {
  shadowColor: '#f08150',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.35,
  shadowRadius: 16,
  elevation: 4,
} as const;

const SAVE_GRADIENT = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
} as const;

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
      <View className="flex-row items-center justify-between px-s4 pt-s1 pb-s2">
        <Text className="text-[16px] font-semibold text-ink">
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
      <View className="flex-row items-center gap-s3 mx-s4 mt-s1 mb-s3 px-s3 h-14 bg-bg rounded-ctrl">
        <View
          className="w-10 h-10 rounded-full border-[1.5px] items-center justify-center"
          style={{ backgroundColor: preset.fill, borderColor: preset.color }}>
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
          className="flex-1 text-[15px] font-medium text-ink py-0"
        />
      </View>

      {/* 颜色选择 */}
      <Text className="text-[12px] font-medium text-ink-3 mx-s4 mb-s2">选择颜色</Text>
      <View className="flex-row items-center justify-between mx-s4 mb-[14px]">
        {categoryColorPresets.map((c, idx) => {
          const active = idx === colorIdx;
          const ringStyle = { borderColor: active ? c.color : 'transparent' };
          return (
            <AppPressable
              key={c.color}
              accessibilityLabel={`选择颜色 ${idx + 1}`}
              accessibilityState={{ selected: active }}
              onPress={() => {
                triggerHaptic('selection');
                setColorIdx(idx);
              }}
              className="w-[30px] h-[30px] rounded-full border-2 items-center justify-center"
              style={ringStyle}
              pressedClassName="scale-[0.92]">
              <View
                className="w-[22px] h-[22px] rounded-full"
                style={{ backgroundColor: c.color }}
              />
            </AppPressable>
          );
        })}
      </View>

      {/* 图标选择（固定高度，避免键盘弹出时面板过高） */}
      <Text className="text-[12px] font-medium text-ink-3 mx-s4 mb-s2">选择图标</Text>
      <ScrollView
        className="max-h-[112px] mx-s3 mb-s3"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View className="flex-row flex-wrap">
          {CAT_ICON_KEYS.map((key, keyIdx) => {
            const active = key === icon;
            const activeCircleStyle = active
              ? {
                  backgroundColor: preset.fill,
                  borderWidth: 1.5,
                  borderColor: preset.color,
                }
              : undefined;
            return (
              <AppPressable
                key={key}
                accessibilityLabel={`选择图标 ${keyIdx + 1}`}
                accessibilityState={{ selected: active }}
                onPress={() => {
                  triggerHaptic('selection');
                  setIcon(key);
                }}
                className="w-[16.666%] items-center py-s1"
                pressedClassName="scale-[0.92]">
                <View
                  className="w-[42px] h-[42px] rounded-full bg-bg items-center justify-center"
                  style={activeCircleStyle}>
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
        className="mx-s4 mt-s1 mb-s1 h-btn rounded-ctrl overflow-hidden"
        style={SAVE_SHADOW}
        pressedClassName="opacity-90">
        <LinearGradient
          colors={[colors.peach1, colors.peach2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={SAVE_GRADIENT}>
          <Text className="text-[14px] font-semibold text-white">添加分类</Text>
        </LinearGradient>
      </AppPressable>
    </BaseSheet>
  );
}
