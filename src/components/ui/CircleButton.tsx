import React, { useCallback } from 'react';
import {
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { colors, layout, motion, shadows } from '../../theme/tokens';
import { UiIcon, type UiIconName } from '../icons/UiIcon';

export type CircleButtonVariant = 'card' | 'fill' | 'plain';

export interface CircleButtonProps {
  icon: UiIconName;
  iconSize?: number;
  variant?: CircleButtonVariant;
  accessibilityLabel: string;
  disabled?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * 圆形小按钮（SPEC §3.4：视觉 36px，hitSlop 外扩 4px 补足 44×44 触控目标）
 */
function CircleButtonInner({
  icon,
  iconSize = 20,
  variant = 'card',
  accessibilityLabel,
  disabled = false,
  onPress,
  style,
}: CircleButtonProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    if (!reducedMotion) {
      scale.value = withTiming(0.92, { duration: motion.dur1 });
    }
  }, [reducedMotion, scale]);

  const handlePressOut = useCallback(() => {
    if (!reducedMotion) {
      scale.value = withTiming(1, { duration: motion.dur1 });
    }
  }, [reducedMotion, scale]);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      accessibilityState={{ disabled }}
      hitSlop={layout.hitSlop}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.base,
        variant === 'card' ? styles.card : null,
        variant === 'fill' ? styles.fill : null,
        animatedStyle,
        disabled ? styles.disabled : null,
        style,
      ]}>
      <UiIcon name={icon} size={iconSize} color={colors.ink2} />
    </AnimatedPressable>
  );
}

export const CircleButton = React.memo(CircleButtonInner);
CircleButton.displayName = 'CircleButton';

const styles = StyleSheet.create({
  disabled: { opacity: 0.4 },
  base: {
    width: layout.circSize,
    height: layout.circSize,
    borderRadius: layout.circSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.card,
    ...shadows.card,
  },
  fill: {
    backgroundColor: colors.fill,
  },
});
