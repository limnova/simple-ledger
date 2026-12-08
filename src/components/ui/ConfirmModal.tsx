import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useUiStore } from '../../store/useUiStore';
import { shadows } from '../../theme/tokens';
import { AppPressable } from './AppPressable';

export function ConfirmModal() {
  const dialog = useUiStore(s => s.confirmDialog);
  const hideConfirm = useUiStore(s => s.hideConfirm);

  return (
    <Modal
      transparent
      visible={!!dialog}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={hideConfirm}>
      <View className="flex-1 bg-scrim items-center justify-center px-8">
        <Pressable className="absolute inset-0" onPress={hideConfirm} />
        {dialog ? (
          <View
            className="w-full max-w-[320px] bg-card rounded-dialog p-s5"
            style={shadows.pop}>
            <Text className="text-[16px] font-semibold text-ink">{dialog.title}</Text>
            <Text className="text-[14px] text-ink-2 leading-[22px] mt-s2 mb-s4">
              {dialog.text}
            </Text>
            <View className="flex-row gap-s2">
              <AppPressable
                onPress={hideConfirm}
                className="flex-1 h-btn rounded-ctrl bg-fill items-center justify-center"
                pressedClassName="bg-line-2">
                <Text className="text-[14px] font-medium text-ink">取消</Text>
              </AppPressable>
              <AppPressable
                onPress={() => {
                  const cb = dialog.onConfirm;
                  hideConfirm();
                  cb();
                }}
                className="flex-1 h-btn rounded-ctrl bg-danger items-center justify-center"
                pressedClassName="opacity-90">
                <Text className="text-[14px] font-semibold text-white">
                  {dialog.confirmLabel ?? '确认'}
                </Text>
              </AppPressable>
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}
