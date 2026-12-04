import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, layout, radius } from '../../../theme/tokens';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';
import { NumText } from '../../ui/NumText';

const KEY_ROWS = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
] as const;

interface NumKeyProps {
  label: string;
  flex?: number;
  onPress: () => void;
}

function NumKey({ label, flex = 1, onPress }: NumKeyProps) {
  return (
    <AppPressable
      onPress={onPress}
      style={[styles.keyBase, { flex }]}
      pressedStyle={styles.keyPressed}>
      <NumText style={styles.keyNumText}>{label}</NumText>
    </AppPressable>
  );
}

interface RecordKeypadProps {
  isReady: boolean;
  isEditMode: boolean;
  onKeyPress: (key: string) => void;
}

export function RecordKeypad({
  isReady,
  isEditMode,
  onKeyPress,
}: RecordKeypadProps) {
  const doneLabel = isEditMode ? '保存' : '完成';

  return (
    <View style={styles.keypad}>
      <View style={styles.keypadLeft}>
        {KEY_ROWS.map((row, idx) => (
          <View key={idx} style={styles.keyRow}>
            {row.map(k => (
              <NumKey key={k} label={k} onPress={() => onKeyPress(k)} />
            ))}
          </View>
        ))}
        <View style={styles.keyRow}>
          <NumKey label="0" flex={2.06} onPress={() => onKeyPress('0')} />
          <NumKey label="." flex={1} onPress={() => onKeyPress('.')} />
        </View>
      </View>

      <View style={styles.keypadRight}>
        <AppPressable
          accessibilityRole="button"
          accessibilityLabel="删除一位"
          onPress={() => onKeyPress('del')}
          style={[styles.keyBase, styles.keyFn]}
          pressedStyle={styles.keyPressed}>
          <UiIcon name="backspace" size={20} color={colors.ink} />
        </AppPressable>

        <AppPressable
          accessibilityRole="button"
          accessibilityLabel={doneLabel}
          onPress={() => onKeyPress('done')}
          style={[styles.keyDoneOuter, isReady && styles.keyDoneReadyShadow]}
          pressedStyle={styles.keyDonePressed}>
          {isReady ? (
            <LinearGradient
              colors={[colors.peach2, colors.coral]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.keyDoneInner}>
              <Text style={styles.keyDoneTextReady}>{doneLabel}</Text>
            </LinearGradient>
          ) : (
            <View style={[styles.keyDoneInner, styles.keyDoneDisabled]}>
              <Text style={styles.keyDoneTextDisabled}>{doneLabel}</Text>
            </View>
          )}
        </AppPressable>

        <AppPressable
          accessibilityRole="button"
          accessibilityLabel="再记一笔"
          onPress={() => onKeyPress('again')}
          style={[styles.keyBase, styles.keyFn]}
          pressedStyle={styles.keyPressed}>
          <Text style={styles.keyAgainText}>再记</Text>
        </AppPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  keypad: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  keypadLeft: {
    flex: 3,
    gap: 8,
  },
  keypadRight: {
    flex: 1,
    gap: 8,
  },
  keyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  keyBase: {
    height: layout.keypadKeyHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.fillSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyFn: {
    backgroundColor: colors.fill,
  },
  keyPressed: {
    backgroundColor: colors.peachBg,
    transform: [{ scale: 0.96 }],
  },
  keyNumText: {
    fontSize: 24,
    color: colors.ink,
  },
  keyDoneOuter: {
    height: layout.keypadKeyHeight * 2 + 8,
    borderRadius: radius.ctrl,
    overflow: 'hidden',
  },
  keyDonePressed: {
    transform: [{ scale: 0.97 }],
  },
  keyDoneReadyShadow: {
    shadowColor: '#e2653a',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 16,
    elevation: 5,
  },
  keyDoneInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyDoneDisabled: {
    backgroundColor: colors.fill,
  },
  keyDoneTextReady: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  keyDoneTextDisabled: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink3,
  },
  keyAgainText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
  },
});
