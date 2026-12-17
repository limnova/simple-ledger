import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, layout, radius } from '../../theme/tokens';
import { EmptyArt, type EmptyArtVariant } from '../icons/EmptyArt';
import { AppPressable } from './AppPressable';
import { GradientButton } from './GradientButton';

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
function EmptyStateInner({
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
    <View style={[styles.wrap, { minHeight }]}>
      <EmptyArt variant={variant} size={artSize} />
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {actionLabel && onAction ? (
        actionStyle === 'primary' ? (
          <GradientButton
            label={actionLabel}
            onPress={onAction}
            style={styles.primaryBtn}
            gradientStyle={styles.primaryBtnGrad}
            textStyle={styles.primaryBtnText}
          />
        ) : (
          <AppPressable
            onPress={onAction}
            accessibilityRole="button"
            style={styles.softBtn}
            pressedStyle={styles.softBtnPressed}>
            <Text style={styles.softBtnText}>{actionLabel}</Text>
          </AppPressable>
        )
      ) : null}
    </View>
  );
}

export const EmptyState = React.memo(EmptyStateInner);
EmptyState.displayName = 'EmptyState';

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
    marginTop: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: colors.ink2,
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 20,
  },
  primaryBtn: {
    marginTop: 14,
  },
  primaryBtnGrad: {
    paddingHorizontal: 26,
  },
  primaryBtnText: {
    fontSize: 14,
  },
  softBtn: {
    marginTop: 12,
    minHeight: layout.buttonHeight,
    paddingHorizontal: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.peachBg,
    borderWidth: 1,
    borderColor: 'rgba(226, 101, 58, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  softBtnPressed: {
    opacity: 0.85,
  },
  softBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.coralDeep,
  },
});
