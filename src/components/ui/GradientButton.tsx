import React from 'react';
import {
  StyleSheet,
  Text,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, layout, radius } from '../../theme/tokens';
import { AppPressable } from './AppPressable';

export const PEACH_GRADIENT_COLORS = [colors.peach1, colors.peach2];
export const PEACH_GRADIENT_START = { x: 0, y: 0 };
export const PEACH_GRADIENT_END = { x: 1, y: 1 };

export interface GradientButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  gradientStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

/**
 * 品牌蜜桃渐变主按钮（统一 EmptyState、DetailSheet、BudgetEditSheet、AddCategorySheet 主 CTA）
 */
function GradientButtonInner({
  label,
  onPress,
  disabled = false,
  accessibilityLabel,
  style,
  gradientStyle,
  textStyle,
}: GradientButtonProps) {
  return (
    <AppPressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={[styles.btn, disabled ? styles.disabled : null, style]}
      pressedStyle={styles.pressed}>
      <LinearGradient
        colors={PEACH_GRADIENT_COLORS}
        start={PEACH_GRADIENT_START}
        end={PEACH_GRADIENT_END}
        style={[styles.gradient, gradientStyle]}>
        <Text style={[styles.label, textStyle]}>{label}</Text>
      </LinearGradient>
    </AppPressable>
  );
}

export const GradientButton = React.memo(GradientButtonInner);
GradientButton.displayName = 'GradientButton';

const styles = StyleSheet.create({
  btn: {
    borderRadius: radius.ctrl,
    overflow: 'hidden',
    shadowColor: colors.peach2,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    elevation: 4,
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.9,
  },
  gradient: {
    height: layout.buttonHeight,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: colors.card,
    fontSize: 15,
    fontWeight: '600',
  },
});
