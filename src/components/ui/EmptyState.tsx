import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, layout } from '../../theme/tokens';
import { EmptyArt, type EmptyArtVariant } from '../icons/EmptyArt';
import { AppPressable } from './AppPressable';

const PRIMARY_SHADOW = {
  shadowColor: '#f08150',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.32,
  shadowRadius: 14,
  elevation: 4,
} as const;

export interface EmptyStateProps {
  variant?: EmptyArtVariant;
  artSize?: number;
  minHeight?: number;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionStyle?: 'primary' | 'soft';
  onAction?: () => void;
}

/**
 * 统一空状态容器：保证最小占位高度不塌陷，内置定制插画、主副提示文案及可选引导按钮
 */
export function EmptyState({
  variant = 'ledger',
  artSize = 84,
  minHeight = 168,
  title,
  subtitle,
  actionLabel,
  actionStyle = 'soft',
  onAction,
}: EmptyStateProps) {
  return (
    <View
      className="items-center justify-center py-s4 px-s4"
      style={{ minHeight }}>
      <EmptyArt variant={variant} size={artSize} />
      <Text className="text-[14px] font-medium text-ink-2 mt-[6px] text-center">
        {title}
      </Text>
      {subtitle ? (
        <Text className="text-sub text-ink-3 mt-s1 text-center">{subtitle}</Text>
      ) : null}
      {actionLabel && onAction ? (
        actionStyle === 'primary' ? (
          <AppPressable
            onPress={onAction}
            className="mt-[14px] rounded-ctrl overflow-hidden"
            style={PRIMARY_SHADOW}
            pressedClassName="opacity-90">
            <LinearGradient
              colors={[colors.peach1, colors.peach2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryBtnGrad}>
              <Text className="text-white text-[14px] font-semibold">{actionLabel}</Text>
            </LinearGradient>
          </AppPressable>
        ) : (
          <AppPressable
            onPress={onAction}
            className="mt-s3 h-[34px] px-[18px] rounded-pill bg-peach-bg border border-[rgba(226,101,58,0.16)] items-center justify-center"
            pressedClassName="bg-[#fbe4d2]">
            <Text className="text-[13px] font-semibold text-coral">{actionLabel}</Text>
          </AppPressable>
        )
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // react-native-linear-gradient 不是 NativeWind 包装组件，静态尺寸仍需 style
  primaryBtnGrad: {
    height: layout.buttonHeight,
    paddingHorizontal: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
