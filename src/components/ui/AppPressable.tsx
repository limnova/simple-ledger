import React, { useCallback, useState } from 'react';
import {
  Pressable,
  type GestureResponderEvent,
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
 * 始终向底层 Pressable 传递静态样式，避免函数式 style 在 css-interop 中丢失样式；
 * 未传 pressedStyle 时不触发 pressed 状态重渲染。
 */
export function AppPressable({
  style,
  pressedStyle,
  onPressIn,
  onPressOut,
  ...rest
}: AppPressableProps) {
  const [pressed, setPressed] = useState(false);

  const handlePressIn = useCallback(
    (e: GestureResponderEvent) => {
      if (pressedStyle) {
        setPressed(true);
      }
      onPressIn?.(e);
    },
    [onPressIn, pressedStyle],
  );

  const handlePressOut = useCallback(
    (e: GestureResponderEvent) => {
      if (pressedStyle) {
        setPressed(false);
      }
      onPressOut?.(e);
    },
    [onPressOut, pressedStyle],
  );

  return (
    <Pressable
      {...rest}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={pressed && pressedStyle ? [style, pressedStyle] : style}
    />
  );
}
