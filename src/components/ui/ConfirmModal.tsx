import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useUiStore } from '../../store/useUiStore';
import { colors, layout, radius, shadows } from '../../theme/tokens';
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
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={hideConfirm} />
        {dialog ? (
          <View style={[styles.box, shadows.pop]}>
            <Text style={styles.title}>{dialog.title}</Text>
            <Text style={styles.text}>{dialog.text}</Text>
            <View style={styles.actions}>
              <AppPressable
                accessibilityRole="button"
                onPress={hideConfirm}
                style={styles.btnGhost}
                pressedStyle={styles.btnGhostPressed}>
                <Text style={styles.btnGhostText}>取消</Text>
              </AppPressable>
              <AppPressable
                accessibilityRole="button"
                onPress={() => {
                  const cb = dialog.onConfirm;
                  hideConfirm();
                  cb();
                }}
                style={styles.btnDanger}
                pressedStyle={styles.btnDangerPressed}>
                <Text style={styles.btnDangerText}>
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

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.scrim,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  box: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: colors.card,
    borderRadius: radius.dialog,
    padding: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  text: {
    fontSize: 14,
    color: colors.ink2,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  btnGhost: {
    flex: 1,
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGhostPressed: {
    backgroundColor: colors.line2,
  },
  btnGhostText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  btnDanger: {
    flex: 1,
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDangerPressed: {
    opacity: 0.9,
  },
  btnDangerText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.card,
  },
});
