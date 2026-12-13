import React from 'react';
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

export function LedgerHeading({
  title,
  leading,
  dateLabel,
  actionLabel,
  onAction,
}: LedgerHeadingProps) {
  const privacy = useLedgerStore(state => state.privacy);
  const togglePrivacy = useLedgerStore(state => state.togglePrivacy);
  const showToast = useUiStore(state => state.showToast);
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
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </AppPressable>
      ) : null}
      <CircleButton
        variant="plain"
        iconSize={iconSize.ic3}
        icon={privacy ? 'eye-off' : 'eye'}
        accessibilityLabel={privacy ? '显示金额' : '隐藏金额'}
        onPress={() => {
          togglePrivacy();
          showToast(privacy ? '金额已显示' : '金额已隐藏');
        }}
      />
    </View>
  );
}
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
  actionText: { ...textStyles.label, color: colors.coralDeep },
});
