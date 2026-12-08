import React, { useEffect, useState } from 'react';
import {
  BackHandler,
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gestures, motion, radius } from '../../theme/tokens';

const SCREEN_H = Dimensions.get('window').height;

export interface BaseSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  avoidKeyboard?: boolean;
  maxHeightPct?: number;
  zIndex?: number;
}

/**
 * 通用底部浮层（支持顶栏 grab 下拉关闭 + 遮罩点击关闭 + Android 返回键关闭）
 */
export function BaseSheet({
  visible,
  onClose,
  children,
  avoidKeyboard = false,
  maxHeightPct = 0.94,
  zIndex = 60,
}: BaseSheetProps) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const [androidKbHeight, setAndroidKbHeight] = useState(0);

  const scrimOpacity = useSharedValue(0);
  const translateY = useSharedValue(SCREEN_H);
  const sheetHeight = useSharedValue(SCREEN_H);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const showSub = Keyboard.addListener('keyboardDidShow', e => {
      setAndroidKbHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKbHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    const ease = Easing.bezier(0.32, 0.72, 0.28, 1);
    if (visible) {
      setMounted(true);
      if (reducedMotion) {
        scrimOpacity.value = 1;
        translateY.value = 0;
      } else {
        scrimOpacity.value = withTiming(1, { duration: motion.dur2 });
        translateY.value = withTiming(0, { duration: motion.dur3, easing: ease });
      }
    } else if (mounted) {
      if (reducedMotion) {
        scrimOpacity.value = 0;
        translateY.value = SCREEN_H;
        setMounted(false);
      } else {
        scrimOpacity.value = withTiming(0, { duration: motion.dur2 });
        translateY.value = withTiming(
          SCREEN_H,
          { duration: motion.dur2, easing: ease },
          finished => {
            if (finished) {
              runOnJS(setMounted)(false);
            }
          },
        );
      }
    }
  }, [mounted, reducedMotion, scrimOpacity, translateY, visible]);

  useEffect(() => {
    if (!visible) {
      return;
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose, visible]);

  const pan = Gesture.Pan()
    .onUpdate(e => {
      const dy = Math.max(0, e.translationY);
      translateY.value = dy;
      // 遮罩透明度跟随下拉距离，拖拽时背景同步变暗/变亮
      if (!reducedMotion) {
        scrimOpacity.value = Math.max(
          0,
          1 - dy / Math.max(sheetHeight.value, 1),
        );
      }
    })
    .onEnd(e => {
      const shouldDismiss =
        e.translationY > gestures.sheetDismissDy ||
        e.velocityY > gestures.sheetFlickVelocity * 1000;
      if (shouldDismiss) {
        runOnJS(onClose)();
      } else {
        scrimOpacity.value = withTiming(1, { duration: motion.dur2 });
        translateY.value = withTiming(0, {
          duration: motion.dur2,
          easing: Easing.bezier(0.32, 0.72, 0.28, 1),
        });
      }
    });

  const scrimStyle = useAnimatedStyle(() => ({
    opacity: scrimOpacity.value,
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!mounted) {
    return null;
  }

  const extraBottom =
    Platform.OS === 'android' && avoidKeyboard ? androidKbHeight : 0;

  const sheetFrame = {
    maxHeight: SCREEN_H * maxHeightPct - extraBottom,
    paddingBottom: extraBottom > 0 ? 12 : Math.max(insets.bottom, 16),
    marginBottom: extraBottom,
  };

  const content = (
    <Animated.View
      style={[styles.sheet, sheetFrame, sheetStyle]}
      onLayout={e => {
        sheetHeight.value = e.nativeEvent.layout.height;
      }}>
      <GestureDetector gesture={pan}>
        <View className="h-6 items-center justify-center">
          <View className="w-10 h-s1 rounded-pill bg-line-2" />
        </View>
      </GestureDetector>
      {children}
    </Animated.View>
  );

  return (
    <View
      className="absolute inset-0 justify-end"
      style={{ zIndex }}
      pointerEvents="box-none"
      accessibilityViewIsModal
      onAccessibilityEscape={onClose}>
      <Animated.View style={[styles.scrim, scrimStyle]}>
        <Pressable className="absolute inset-0" onPress={onClose} />
      </Animated.View>

      <KeyboardAvoidingView
        enabled={avoidKeyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="justify-end"
        pointerEvents="box-none">
        {content}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  // Animated.View 不是 NativeWind 包装组件，动画壳层的静态样式保留在 style
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.scrim,
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.overlay,
    borderTopRightRadius: radius.overlay,
    shadowColor: '#2b2a33',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.18,
    shadowRadius: 40,
    elevation: 16,
  },
});
