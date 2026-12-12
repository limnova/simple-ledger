import React, { useEffect, useState } from 'react';
import {
  BackHandler,
  useWindowDimensions,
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
  const { height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const [keyboardTop, setKeyboardTop] = useState<number | null>(null);

  const scrimOpacity = useSharedValue(0);
  const translateY = useSharedValue(height);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const showSub = Keyboard.addListener('keyboardDidShow', e => {
      setKeyboardTop(e.endCoordinates.screenY);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardTop(null);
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
        translateY.value = withTiming(0, {
          duration: motion.dur3,
          easing: ease,
        });
      }
    } else if (mounted) {
      if (reducedMotion) {
        scrimOpacity.value = 0;
        translateY.value = height;
        setMounted(false);
      } else {
        scrimOpacity.value = withTiming(0, { duration: motion.dur2 });
        translateY.value = withTiming(
          height,
          { duration: motion.dur2, easing: ease },
          finished => {
            if (finished) {
              runOnJS(setMounted)(false);
            }
          },
        );
      }
    }
  }, [height, mounted, reducedMotion, scrimOpacity, translateY, visible]);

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
      translateY.value = Math.max(0, e.translationY);
    })
    .onEnd(e => {
      const shouldDismiss =
        e.translationY > gestures.sheetDismissDy ||
        e.velocityY > gestures.sheetFlickVelocity * 1000;
      if (shouldDismiss) {
        runOnJS(onClose)();
      } else {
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
    avoidKeyboard && keyboardTop !== null
      ? Math.max(0, height - keyboardTop)
      : 0;

  const paddingBottom = extraBottom > 0 ? 12 : Math.max(insets.bottom, 16);

  const content = (
    <Animated.View
      style={[
        styles.sheet,
        {
          maxHeight:
            Math.min(height * maxHeightPct, height - insets.top) - extraBottom,
          paddingBottom,
          marginBottom: extraBottom,
        },
        sheetStyle,
      ]}>
      <GestureDetector gesture={pan}>
        <View style={styles.grabArea}>
          <View style={styles.grabPill} />
        </View>
      </GestureDetector>
      {children}
    </Animated.View>
  );

  return (
    <View style={[styles.overlay, { zIndex }]} pointerEvents="box-none">
      <Animated.View style={[styles.scrim, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <KeyboardAvoidingView
        enabled={avoidKeyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.kav}
        pointerEvents="box-none">
        {content}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 60,
    justifyContent: 'flex-end',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.scrim,
  },
  kav: {
    justifyContent: 'flex-end',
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
  grabArea: {
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grabPill: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.line2,
  },
});
