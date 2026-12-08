import React from 'react';
import { Image, StyleSheet, View, type ViewProps } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/tokens';
import { cn } from '../../utils/cn';

const PAPER_GRAIN = require('../../assets/images/paper_grain.png');

export interface PaperBgProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * 暖奶油纸感底纹容器（SPEC §1：细颗粒纸感铺在页面底 + 顶部状态栏安全区渐隐遮罩防滚动文字重叠）
 */
export function PaperBg({ className, children, ...rest }: PaperBgProps) {
  const insets = useSafeAreaInsets();

  return (
    <View className={cn('flex-1 bg-bg', className)} {...rest}>
      <Image
        source={PAPER_GRAIN}
        resizeMode="repeat"
        pointerEvents="none"
        className="absolute inset-0 w-full h-full opacity-75"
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
  // react-native-linear-gradient 不是 NativeWind 包装组件，定位仍需 style
  topShield: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
});
