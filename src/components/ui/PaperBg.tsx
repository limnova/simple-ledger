import React from 'react';
import { Image, StyleSheet, View, type ViewProps } from 'react-native';
import { colors } from '../../theme/tokens';

const PAPER_GRAIN = require('../../assets/images/paper_grain.png');

export interface PaperBgProps extends ViewProps {
  children: React.ReactNode;
}

/**
 * 暖奶油纸感底纹容器（SPEC §1：细颗粒纸感铺在页面底，opacity ~0.045）
 */
export function PaperBg({ style, children, ...rest }: PaperBgProps) {
  return (
    <View style={[styles.container, style]} {...rest}>
      <Image
        source={PAPER_GRAIN}
        resizeMode="repeat"
        pointerEvents="none"
        style={styles.grain}
      />
      {children}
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
    opacity: 0.75,
  },
});
