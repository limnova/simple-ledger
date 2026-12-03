import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

const OPTIONS = {
  enableVibrateFallback: false,
  ignoreAndroidSystemSettings: false,
};

export function triggerHaptic(
  type: 'selection' | 'impactLight' | 'impactMedium' | 'notificationSuccess' | 'notificationWarning' = 'selection',
) {
  try {
    ReactNativeHapticFeedback.trigger(type, OPTIONS);
  } catch {
    // 测试环境或不支持触觉反馈的设备上静默忽略
  }
}
