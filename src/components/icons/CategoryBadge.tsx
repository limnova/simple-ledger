import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, iconSize, radius } from '../../theme/tokens';
import { CatIcon, type CatIconProps } from './CatIcon';
import { UiIcon } from './UiIcon';

interface CategoryBadgeProps extends Omit<CatIconProps, 'size'> {
  selected?: boolean;
}

function CategoryBadgeInner({
  name,
  color,
  fill,
  selected = false,
}: CategoryBadgeProps) {
  return (
    <View style={[styles.badge, selected ? { borderColor: color } : null]}>
      <View style={[styles.tint, { backgroundColor: fill }]} />
      <CatIcon name={name} color={color} fill={fill} size={iconSize.ic4} />
      {selected ? (
        <View style={[styles.check, { backgroundColor: color }]}>
          <UiIcon name="check" size={iconSize.ic1} color={colors.card} />
        </View>
      ) : null}
    </View>
  );
}

export const CategoryBadge = React.memo(CategoryBadgeInner);
CategoryBadge.displayName = 'CategoryBadge';

const styles = StyleSheet.create({
  badge: {
    width: iconSize.ic5,
    height: iconSize.ic5,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  tint: {
    ...StyleSheet.absoluteFill,
    borderRadius: radius.pill,
    opacity: 0.4,
  },
  check: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    borderRadius: radius.pill,
  },
});
