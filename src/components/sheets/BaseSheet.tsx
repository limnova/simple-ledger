import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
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
import { SheetHeader, type SheetHeaderProps } from './SheetHeader';

export { SheetHeader, type SheetHeaderProps };

const SHEET_EASING = Easing.bezier(
  motion.ease[0],
  motion.ease[1],
  motion.ease[2],
  motion.ease[3],
);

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
 * 关闭完全结束后卸载 children，避免隐藏面板持有后台 store 订阅或全局键盘监听。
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
  const mountedRef = useRef(visible);
  const [keyboardTop, setKeyboardTop] = useState<number | null>(null);

  const scrimOpacity = useSharedValue(0);
  const translateY = useSharedValue(height);

  useEffect(() => {
    if (Platform.OS !== 'android' || !avoidKeyboard || !mounted) {
      setKeyboardTop(null);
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
      setKeyboardTop(null);
    };
  }, [avoidKeyboard, mounted]);

  useEffect(() => {
    if (visible) {
      mountedRef.current = true;
      setMounted(true);
      if (reducedMotion) {
        scrimOpacity.value = 1;
        translateY.value = 0;
      } else {
        scrimOpacity.value = withTiming(1, { duration: motion.dur2 });
        translateY.value = withTiming(0, {
          duration: motion.dur3,
          easing: SHEET_EASING,
        });
      }
    } else if (mountedRef.current) {
      const finishClose = () => {
        mountedRef.current = false;
        setMounted(false);
      };
      if (reducedMotion) {
        scrimOpacity.value = 0;
        translateY.value = height;
        finishClose();
      } else {
        scrimOpacity.value = withTiming(0, { duration: motion.dur2 });
        translateY.value = withTiming(
          height,
          { duration: motion.dur2, easing: SHEET_EASING },
          finished => {
            if (finished) {
              runOnJS(finishClose)();
            }
          },
        );
      }
    }
  }, [height, reducedMotion, scrimOpacity, translateY, visible]);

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

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .onUpdate(e => {
          translateY.value = Math.max(0, e.translationY);
        })
        .onEnd(e => {
          const shouldDismiss =
            e.translationY > gestures.sheetDismissDy ||
            e.velocityY > gestures.sheetFlickVelocity * 1000;
          if (shouldDismiss) {
            runOnJS(onClose)();
          } else if (reducedMotion) {
            translateY.value = 0;
          } else {
            translateY.value = withTiming(0, {
              duration: motion.dur2,
              easing: SHEET_EASING,
            });
          }
        }),
    [onClose, reducedMotion, translateY],
  );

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

BaseSheet.Header = SheetHeader;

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
    shadowColor: colors.ink,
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
