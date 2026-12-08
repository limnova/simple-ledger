import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Keyboard,
  Platform,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUiStore } from '../../store/useUiStore';
import { layout, shadows } from '../../theme/tokens';
import { triggerHaptic } from '../../utils/haptics';
import { AppPressable } from './AppPressable';

interface ToastHostProps {
  /** 主 Tab 页显示底栏；预算子页等无底栏页面使用更低的悬浮位置 */
  tabBarVisible?: boolean;
}

/**
 * 全局 Toast（SPEC §4：悬浮在 tabbar + 38px 处避让中央 FAB，支持 5 秒撤销）
 * 底部面板打开时移至顶部，避免遮挡记账键盘与操作按钮。
 */
export function ToastHost({ tabBarVisible = true }: ToastHostProps) {
  const insets = useSafeAreaInsets();
  const toast = useUiStore(s => s.toast);
  const hideToast = useUiStore(s => s.hideToast);
  const sheetOpen = useUiStore(
    s =>
      s.recordSheet.open ||
      s.detailRecordId !== null ||
      s.budgetSheetTarget !== null ||
      s.helpSheetOpen ||
      s.backupSheetOpen,
  );
  // 键盘弹出时主动抬高 Toast，避免被输入法遮挡（edge-to-edge 下窗口不会自动让位）
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, e => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    // Android 由 accessibilityLiveRegion 播报；iOS 主动播报，面板打开时也能被读到
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(
        toast.onUndo ? `${toast.text}，可撤销` : toast.text,
      );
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
      style={
        sheetOpen
          ? { top: insets.top + 12 }
          : {
              bottom:
                (tabBarVisible
                  ? layout.tabbarHeight + 38 + insets.bottom
                  : insets.bottom + 24) + keyboardHeight,
            }
      }>
      <Animated.View
        key={toast.id}
        entering={FadeInDown.duration(220)}
        exiting={FadeOutDown.duration(180)}
        // 无操作按钮的提示不拦截触摸，避免悬浮在面板上时挡住底层控件
        pointerEvents={toast.onUndo ? 'auto' : 'none'}>
        <View
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          className="flex-row items-center gap-s3 bg-[rgba(43,42,51,0.92)] rounded-pill py-s2 px-s4 max-w-full"
          style={shadows.pop}>
          <Text className="text-white text-[14px] leading-[20px] shrink" numberOfLines={2}>
            {toast.text}
          </Text>
          {toast.onUndo ? (
            <AppPressable
              hitSlop={10}
              accessibilityLabel={toast.undoLabel ?? '撤销'}
              pressedClassName="opacity-70"
              onPress={() => {
                triggerHaptic('selection');
                const fn = toast.onUndo;
                hideToast();
                fn?.();
              }}>
              <Text className="text-peach-1 text-[14px] font-semibold">
                {toast.undoLabel ?? '撤销'}
              </Text>
            </AppPressable>
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
}
