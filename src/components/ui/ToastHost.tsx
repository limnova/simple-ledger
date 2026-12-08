import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUiStore } from '../../store/useUiStore';
import { layout, shadows } from '../../theme/tokens';

/**
 * 全局 Toast（SPEC §4：悬浮在 tabbar + 38px 处避让中央 FAB，支持 5 秒撤销）
 */
export function ToastHost() {
  const insets = useSafeAreaInsets();
  const toast = useUiStore(s => s.toast);
  const hideToast = useUiStore(s => s.hideToast);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = setTimeout(() => {
      hideToast();
    }, toast.duration);
    return () => clearTimeout(timer);
  }, [hideToast, toast]);

  if (!toast) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-s4 right-s4 z-[90] items-center"
      style={{ bottom: layout.tabbarHeight + 38 + insets.bottom }}>
      <Animated.View key={toast.id} entering={FadeInDown.duration(220)} exiting={FadeOutDown.duration(180)}>
        <View
          className="flex-row items-center gap-s3 bg-[rgba(43,42,51,0.92)] rounded-pill py-s2 px-s4 max-w-full"
          style={shadows.pop}>
          <Text className="text-white text-[14px] leading-[20px] shrink" numberOfLines={2}>
            {toast.text}
          </Text>
          {toast.onUndo ? (
            <Pressable
              hitSlop={8}
              onPress={() => {
                const fn = toast.onUndo;
                hideToast();
                fn?.();
              }}>
              <Text className="text-peach-1 text-[14px] font-semibold">
                {toast.undoLabel ?? '撤销'}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
}
