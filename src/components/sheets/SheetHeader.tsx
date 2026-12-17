import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/tokens';
import { CircleButton } from '../ui/CircleButton';

export interface SheetHeaderProps {
  title: string;
  subtitle?: string;
  leading?: React.ReactNode;
  onClose: () => void;
}

/**
 * 统一底部面板顶栏（标题 + 可选左侧图标/副标题 + 右侧关闭圆钮）
 */
function SheetHeaderInner({
  title,
  subtitle,
  leading,
  onClose,
}: SheetHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {leading}
        <View style={styles.headerTitles}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      <CircleButton
        icon="x"
        variant="fill"
        accessibilityLabel="关闭"
        onPress={onClose}
      />
    </View>
  );
}

export const SheetHeader = React.memo(SheetHeaderInner);
SheetHeader.displayName = 'SheetHeader';

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  headerTitles: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.ink3,
    marginTop: 2,
  },
});
