import React from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { UiIcon, type UiIconName } from '../components/icons/UiIcon';
import { useUiStore } from '../store/useUiStore';
import { colors, layout, motion, shadows } from '../theme/tokens';
import { cn } from '../utils/cn';
import { triggerHaptic } from '../utils/haptics';

const TAB_META: Record<string, { label: string; icon: UiIconName }> = {
  Home: { label: '首页', icon: 'home' },
  Records: { label: '流水', icon: 'receipt' },
  Reports: { label: '报表', icon: 'pie' },
  Me: { label: '我的', icon: 'user' },
};

const FAB_LIFT = 24;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const BAR_SHADOW = Platform.select({
  ios: {
    shadowColor: '#2b2a33',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
  },
  android: { elevation: 10 },
  default: {},
});

/**
 * 底部导航栏（4 Tab + 中央 56px 蜜桃悬浮 FAB，严格遵循 design/SPEC.md §4）
 * FAB 作为外层容器的独立兄弟节点悬浮在圆角底栏上方，避免 Android elevation/borderRadius 裁切。
 */
export function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const openRecordSheet = useUiStore(s => s.openRecordSheet);
  const reducedMotion = useReducedMotion();
  const fabScale = useSharedValue(1);

  const fabAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  const leftRoutes = state.routes.slice(0, 2);
  const rightRoutes = state.routes.slice(2, 4);

  const renderTab = (route: (typeof state.routes)[number], index: number) => {
    const isFocused = state.index === index;
    const meta = TAB_META[route.name] ?? {
      label: route.name,
      icon: 'home' as UiIconName,
    };

    const onPress = () => {
      Keyboard.dismiss();
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (event.defaultPrevented) {
        return;
      }
      triggerHaptic('selection');
      if (!isFocused) {
        navigation.navigate(route.name);
      }
    };

    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: isFocused }}
        accessibilityLabel={meta.label}
        onPress={onPress}
        className="flex-1 items-center justify-center gap-s1">
        <UiIcon
          name={meta.icon}
          size={24}
          color={isFocused ? colors.coral : colors.ink3}
          strokeWidth={isFocused ? 2.4 : 2}
        />
        <Text
          className={cn(
            'text-[11px] font-medium leading-[13px]',
            isFocused ? 'text-coral' : 'text-ink-3',
          )}>
          {meta.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-0 right-0 bottom-0 justify-end"
      style={{ height: layout.tabbarHeight + insets.bottom + FAB_LIFT }}>
      {/* 圆角白底导航条 */}
      <View
        className="flex-row items-stretch px-1 bg-[rgba(255,255,255,0.96)] rounded-t-overlay border-t border-[rgba(43,42,51,0.05)]"
        style={[
          BAR_SHADOW,
          { height: layout.tabbarHeight + insets.bottom, paddingBottom: insets.bottom },
        ]}>
        {leftRoutes.map((route, i) => renderTab(route, i))}

        <View className="flex-[1.15] items-center justify-end pb-[10px]">
          <Text className="text-[11px] font-medium leading-[13px] text-ink-3">记一笔</Text>
        </View>

        {rightRoutes.map((route, i) => renderTab(route, i + 2))}
      </View>

      {/* 独立悬浮的中央蜜桃 FAB（不被底栏圆角/阴影裁切） */}
      <View pointerEvents="box-none" className="absolute top-0 left-0 right-0 items-center z-20">
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel="记一笔"
          onPress={() => {
            Keyboard.dismiss();
            triggerHaptic('impactLight');
            openRecordSheet();
          }}
          onPressIn={() => {
            if (!reducedMotion) {
              fabScale.value = withTiming(0.9, { duration: motion.dur1 });
            }
          }}
          onPressOut={() => {
            if (!reducedMotion) {
              fabScale.value = withTiming(1, { duration: motion.dur1 });
            }
          }}
          style={[styles.fabOuter, shadows.fab, fabAnimStyle]}>
          <LinearGradient
            colors={[colors.peach1, colors.peach2]}
            start={{ x: 0.15, y: 0 }}
            end={{ x: 0.85, y: 1 }}
            style={styles.fabGradient}>
            <UiIcon name="plus" size={24} color="#ffffff" strokeWidth={2.4} />
          </LinearGradient>
        </AnimatedPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // AnimatedPressable 不经过 NativeWind 的 jsx-runtime；LinearGradient 也不是包装组件
  fabOuter: {
    width: layout.fabSize,
    height: layout.fabSize,
    borderRadius: layout.fabSize / 2,
    borderWidth: 4,
    borderColor: colors.card,
    backgroundColor: colors.peach2,
    overflow: 'hidden',
  },
  fabGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
