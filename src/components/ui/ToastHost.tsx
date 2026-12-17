import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutDown,
  useReducedMotion,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUiStore } from '../../store/useUiStore';
import { colors, layout, motion, radius, shadows } from '../../theme/tokens';
import { AppPressable } from './AppPressable';

/**
 * 全局 Toast（SPEC §4：悬浮在 tabbar + 38px 处避让中央 FAB，支持 5 秒撤销）
 */
export function ToastHost() {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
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
      style={[
        styles.wrapper,
        { bottom: layout.tabbarHeight + 38 + insets.bottom },
      ]}>
      <Animated.View
        key={toast.id}
        entering={reducedMotion ? undefined : FadeInDown.duration(motion.dur2)}
        exiting={reducedMotion ? undefined : FadeOutDown.duration(motion.dur1)}
        style={[styles.pill, shadows.pop]}>
        <Text style={styles.text} numberOfLines={2}>
          {toast.text}
        </Text>
        {toast.onUndo ? (
          <AppPressable
            accessibilityRole="button"
            hitSlop={8}
            pressedStyle={styles.undoPressed}
            onPress={() => {
              const fn = toast.onUndo;
              hideToast();
              fn?.();
            }}>
            <Text style={styles.undoText}>{toast.undoLabel ?? '撤销'}</Text>
          </AppPressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 90,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(43, 42, 51, 0.92)',
    borderRadius: radius.pill,
    paddingVertical: 8,
    paddingHorizontal: 16,
    maxWidth: '100%',
  },
  text: {
    color: colors.card,
    fontSize: 14,
    lineHeight: 20,
    flexShrink: 1,
  },
  undoText: {
    color: colors.peach1,
    fontSize: 14,
    fontWeight: '600',
  },
  undoPressed: {
    opacity: 0.7,
  },
});
