import React, { useState } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

export interface AppPressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
}

/**
 * 兼容 NativeWind v4 (react-native-css-interop) + RN 0.88 Fabric 的 Pressable 封装：
 * 始终向底层 Pressable 传递静态样式数组，避免函数式 style 在 css-interop 中丢失样式。
 */
export function AppPressable({
  style,
  pressedStyle,
  onPressIn,
  onPressOut,
  ...rest
}: AppPressableProps) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      {...rest}
      onPressIn={e => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={e => {
        setPressed(false);
        onPressOut?.(e);
      }}
      style={[style, pressed && pressedStyle]}
    />
  );
}
