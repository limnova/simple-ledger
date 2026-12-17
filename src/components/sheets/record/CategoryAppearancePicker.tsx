import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { categoryColorPresets, colors, radius } from '../../../theme/tokens';
import { triggerHaptic } from '../../../utils/haptics';
import {
  CAT_ICON_KEYS,
  categoryIconLabels,
  type CatIconKey,
} from '../../icons/CatIcon';
import { CategoryBadge } from '../../icons/CategoryBadge';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';

interface Props {
  colorIdx: number;
  icon: CatIconKey;
  onColorChange: (index: number) => void;
  onIconChange: (icon: CatIconKey) => void;
}

function CategoryAppearancePickerInner({
  colorIdx,
  icon,
  onColorChange,
  onIconChange,
}: Props) {
  const preset = categoryColorPresets[colorIdx] ?? categoryColorPresets[0];
  return (
    <ScrollView
      style={styles.picker}
      keyboardShouldPersistTaps="handled"
      nestedScrollEnabled
    >
      {/* 颜色选择 */}
      <Text style={styles.sectionLabel}>选择颜色 · {preset.label}</Text>
      <View style={styles.colorRow}>
        {categoryColorPresets.map((c, idx) => {
          const active = idx === colorIdx;
          return (
            <AppPressable
              key={c.color}
              accessibilityRole="radio"
              accessibilityLabel={c.label}
              accessibilityState={{ checked: active }}
              onPress={() => {
                triggerHaptic('selection');
                onColorChange(idx);
              }}
              style={styles.colorCell}
              pressedStyle={styles.pressedScale}
            >
              <View style={[styles.colorDot, { backgroundColor: c.color }]}>
                {active ? (
                  <UiIcon name="check" size={16} color={colors.card} />
                ) : null}
              </View>
            </AppPressable>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>
        选择图标 · {categoryIconLabels[icon]}
      </Text>
      <View style={styles.iconGrid}>
        {CAT_ICON_KEYS.map(key => {
          const active = key === icon;
          return (
            <AppPressable
              key={key}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLabel={categoryIconLabels[key]}
              onPress={() => {
                triggerHaptic('selection');
                onIconChange(key);
              }}
              style={styles.iconCell}
              pressedStyle={styles.pressedScale}
            >
              <CategoryBadge
                name={key}
                color={preset.color}
                fill={preset.fill}
                selected={active}
              />
            </AppPressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

export const CategoryAppearancePicker = React.memo(
  CategoryAppearancePickerInner,
);
CategoryAppearancePicker.displayName = 'CategoryAppearancePicker';
const styles = StyleSheet.create({
  picker: { flexGrow: 0, flexShrink: 1 },
  sectionLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: colors.ink2,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  colorCell: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGrid: {
    marginHorizontal: 12,
    marginBottom: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  iconCell: {
    width: '16.666%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  pressedScale: {
    transform: [{ scale: 0.92 }],
  },
});
