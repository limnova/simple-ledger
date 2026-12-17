import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, type CategoryMeta } from '../../../theme/tokens';
import { triggerHaptic } from '../../../utils/haptics';
import { CatIcon } from '../../icons/CatIcon';
import { AppPressable } from '../../ui/AppPressable';

interface CategoryMigrationPickerProps {
  relatedCount: number;
  candidates: readonly CategoryMeta[];
  selectedKey: string;
  onSelect: (key: string) => void;
}

function CategoryMigrationPickerInner({
  relatedCount,
  candidates,
  selectedKey,
  onSelect,
}: CategoryMigrationPickerProps) {
  return (
    <View style={styles.migrateBox}>
      <Text style={styles.migrateLabel}>
        删除前将 {relatedCount} 笔历史账单迁移至：
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.migrateRow}>
        {candidates.map(c => {
          const active = c.key === selectedKey;
          return (
            <AppPressable
              key={c.key}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              onPress={() => {
                triggerHaptic('selection');
                onSelect(c.key);
              }}
              style={[
                styles.migrateChip,
                active ? styles.migrateChipActive : null,
              ]}
              pressedStyle={styles.chipPressed}>
              <CatIcon name={c.icon} color={c.color} fill={c.fill} size={20} />
              <Text
                style={[
                  styles.migrateChipText,
                  active ? styles.migrateChipTextActive : null,
                ]}>
                {c.name}
              </Text>
            </AppPressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export const CategoryMigrationPicker = React.memo(CategoryMigrationPickerInner);
CategoryMigrationPicker.displayName = 'CategoryMigrationPicker';

const styles = StyleSheet.create({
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
  chipPressed: {
    opacity: 0.8,
  },
  migrateChipText: {
    fontSize: 12,
    color: colors.ink2,
  },
  migrateChipTextActive: {
    color: colors.coral,
  },
});
