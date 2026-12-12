import React from 'react';
import { Image, StyleSheet, View, type ViewProps } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/tokens';

const PAPER_GRAIN = require('../../assets/images/paper_grain.png');

export interface PaperBgProps extends ViewProps {
  children: React.ReactNode;
}

/**
 * 暖奶油纸感底纹容器（SPEC §1：细颗粒纸感铺在页面底 + 顶部状态栏安全区渐隐遮罩防滚动文字重叠）
 */
export function PaperBg({ style, children, ...rest }: PaperBgProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, style]} {...rest}>
      <Image
        source={PAPER_GRAIN}
        resizeMode="repeat"
        pointerEvents="none"
        style={styles.grain}
      />
      {children}
      {insets.top > 0 ? (
        <LinearGradient
          pointerEvents="none"
          colors={[colors.bg, colors.bg, 'rgba(246, 243, 238, 0)']}
          locations={[0, 0.72, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.topShield, { height: insets.top + 10 }]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  grain: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
    opacity: 0.045,
  },
  topShield: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
});
