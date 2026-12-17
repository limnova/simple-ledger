import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import {
  colors,
  iconSize,
  layout,
  spacing,
  textStyles,
  typography,
} from '../../theme/tokens';
import { AppPressable } from './AppPressable';
import { CircleButton } from './CircleButton';
import { NumText } from './NumText';

interface LedgerHeadingProps {
  title: string;
  leading?: React.ReactNode;
  dateLabel?: string;
  actionLabel?: string;
  onAction?: () => void;
}

function LedgerHeadingInner({
  title,
  leading,
  dateLabel,
  actionLabel,
  onAction,
}: LedgerHeadingProps) {
  const privacy = useLedgerStore(state => state.privacy);
  const togglePrivacy = useLedgerStore(state => state.togglePrivacy);
  const showToast = useUiStore(state => state.showToast);

  const handleTogglePrivacy = useCallback(() => {
    const nextPrivacy = !useLedgerStore.getState().privacy;
    togglePrivacy();
    showToast(nextPrivacy ? '金额已隐藏' : '金额已显示');
  }, [showToast, togglePrivacy]);

  return (
    <View style={styles.row}>
      {leading}
      <View style={styles.headingText}>
        {dateLabel ? <NumText style={styles.date}>{dateLabel}</NumText> : null}
        <Text accessibilityRole="header" style={textStyles.pageTitle}>
          {title}
        </Text>
      </View>
      {actionLabel && onAction ? (
        <AppPressable
          accessibilityRole="button"
          onPress={onAction}
          style={styles.action}
          pressedStyle={styles.actionPressed}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </AppPressable>
      ) : null}
      <CircleButton
        variant="plain"
        iconSize={iconSize.ic3}
        icon={privacy ? 'eye-off' : 'eye'}
        accessibilityLabel={privacy ? '显示金额' : '隐藏金额'}
        onPress={handleTogglePrivacy}
      />
    </View>
  );
}

export const LedgerHeading = React.memo(LedgerHeadingInner);
LedgerHeading.displayName = 'LedgerHeading';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    marginHorizontal: spacing.gutter,
    marginBottom: spacing.s3,
    minHeight: layout.buttonHeight,
  },
  headingText: { flex: 1 },
  date: {
    ...textStyles.label,
    fontFamily: typography.numFamily.medium,
  },
  action: { minHeight: layout.buttonHeight, justifyContent: 'center' },
  actionPressed: { opacity: 0.7 },
  actionText: { ...textStyles.label, color: colors.coralDeep },
});
