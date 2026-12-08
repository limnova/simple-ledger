import React from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { colors, layout, motion, shadows } from '../../theme/tokens';
import { UiIcon, type UiIconName } from '../icons/UiIcon';

export type CircleButtonVariant = 'card' | 'fill' | 'heroEye' | 'inkEye';

export interface CircleButtonProps {
  icon: UiIconName;
  iconSize?: number;
  variant?: CircleButtonVariant;
  accessibilityLabel: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * 圆形小按钮（SPEC §3.4：视觉 36px，hitSlop 外扩 4px 补足 44×44 触控目标）
 * 注：Animated.createAnimatedComponent 不经过 NativeWind 的 jsx-runtime，
 * 因此动画壳层的静态样式继续使用 StyleSheet。
 */
export function CircleButton({
  icon,
  iconSize = 16,
  variant = 'card',
  accessibilityLabel,
  onPress,
  style,
}: CircleButtonProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const iconColor =
    variant === 'heroEye'
      ? '#ffffff'
      : variant === 'inkEye'
        ? colors.coral
        : colors.ink2;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={layout.hitSlop}
      onPress={onPress}
      onPressIn={() => {
        if (!reducedMotion) {
          scale.value = withTiming(0.92, { duration: motion.dur1 });
        }
      }}
      onPressOut={() => {
        if (!reducedMotion) {
          scale.value = withTiming(1, { duration: motion.dur1 });
        }
      }}
      style={[
        styles.base,
        variant === 'card' && [styles.card, shadows.card],
        variant === 'fill' && styles.fill,
        variant === 'heroEye' && styles.heroEye,
        variant === 'inkEye' && styles.inkEye,
        animatedStyle,
        style,
      ]}>
      <UiIcon name={icon} size={iconSize} color={iconColor} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: layout.circSize,
    height: layout.circSize,
    borderRadius: layout.circSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.card,
  },
  fill: {
    backgroundColor: colors.fill,
  },
  heroEye: {
    backgroundColor: 'rgba(46, 32, 24, 0.26)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  inkEye: {
    backgroundColor: colors.peachBg,
    borderWidth: 1,
    borderColor: 'rgba(226, 101, 58, 0.14)',
  },
});
