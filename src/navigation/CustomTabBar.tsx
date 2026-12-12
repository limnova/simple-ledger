import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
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
import { colors, layout, motion, radius, shadows } from '../theme/tokens';
import { triggerHaptic } from '../utils/haptics';

const TAB_META: Record<string, { label: string; icon: UiIconName }> = {
  Home: { label: '首页', icon: 'home' },
  Records: { label: '流水', icon: 'receipt' },
  Reports: { label: '报表', icon: 'pie' },
  Me: { label: '我的', icon: 'user' },
};

const FAB_LIFT = 24;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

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
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!isFocused && !event.defaultPrevented) {
        triggerHaptic('selection');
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
        style={styles.tabItem}
      >
        <View style={[styles.iconTray, isFocused && styles.activeTray]}>
          <UiIcon
            name={meta.icon}
            size={24}
            color={isFocused ? colors.coralDeep : colors.ink2}
          />
        </View>
        <Text
          style={[
            styles.tabLabel,
            isFocused ? styles.tabLabelActive : styles.tabLabelInactive,
          ]}
        >
          {meta.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          height: layout.tabbarHeight + insets.bottom + FAB_LIFT,
        },
      ]}
    >
      {/* 圆角白底导航条 */}
      <View
        style={[
          styles.bar,
          {
            height: layout.tabbarHeight + insets.bottom,
            paddingBottom: insets.bottom,
          },
        ]}
      >
        {leftRoutes.map((route, i) => renderTab(route, i))}

        <View style={styles.fabSlot}>
          <Text style={styles.fabLabel}>记一笔</Text>
        </View>

        {rightRoutes.map((route, i) => renderTab(route, i + 2))}
      </View>

      {/* 独立悬浮的中央蜜桃 FAB（不被底栏圆角/阴影裁切） */}
      <View pointerEvents="box-none" style={styles.fabAnchor}>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel="记一笔"
          onPress={() => {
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
          style={[styles.fabOuter, shadows.fab, fabAnimStyle]}
        >
          <LinearGradient
            colors={[colors.peach1, colors.peach2]}
            start={{ x: 0.15, y: 0 }}
            end={{ x: 0.85, y: 1 }}
            style={styles.fabGradient}
          >
            <UiIcon name="plus" size={32} color={colors.card} />
          </LinearGradient>
        </AnimatedPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderTopLeftRadius: radius.overlay,
    borderTopRightRadius: radius.overlay,
    borderTopWidth: 1,
    borderColor: 'rgba(43, 42, 51, 0.05)',
    ...Platform.select({
      ios: {
        shadowColor: '#2b2a33',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.06,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTray: {
    width: 48,
    height: layout.chipHeight,
    borderRadius: layout.chipHeight / 2,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTray: { backgroundColor: colors.peachBg },
  tabLabel: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  tabLabelActive: {
    color: colors.coralDeep,
  },
  tabLabelInactive: {
    color: colors.ink2,
  },
  fabSlot: {
    flex: 1.15,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 8,
  },
  fabAnchor: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  fabOuter: {
    width: layout.fabSize,
    height: layout.fabSize,
    borderRadius: layout.fabSize / 2,
    borderWidth: 4,
    borderColor: colors.card,
    backgroundColor: colors.peach2,
    overflow: 'hidden',
    ...Platform.select({
      android: {
        elevation: 14,
      },
    }),
  },
  fabGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabLabel: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    color: colors.coralDeep,
  },
});
