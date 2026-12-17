import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, layout, radius } from '../../../theme/tokens';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';
import {
  PEACH_GRADIENT_END,
  PEACH_GRADIENT_START,
} from '../../ui/GradientButton';
import { NumText } from '../../ui/NumText';

const KEY_ROWS = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
] as const;

const DONE_GRADIENT_COLORS = [colors.peach2, colors.coral];

interface NumKeyProps {
  label: string;
  onPressKey: (key: string) => void;
}

const NumKey = React.memo(function NumKeyInner({
  label,
  onPressKey,
}: NumKeyProps) {
  const handlePress = useCallback(
    () => onPressKey(label),
    [label, onPressKey],
  );
  return (
    <AppPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={handlePress}
      style={[styles.keyBase, styles.keyFlexOne]}
      pressedStyle={styles.keyPressed}>
      <NumText style={styles.keyNumText}>{label}</NumText>
    </AppPressable>
  );
});

interface RecordKeypadProps {
  isReady: boolean;
  isEditMode: boolean;
  hasOperator: boolean;
  onKeyPress: (key: string) => void;
}

function RecordKeypadInner({
  isReady,
  isEditMode,
  hasOperator,
  onKeyPress,
}: RecordKeypadProps) {
  const doneLabel = hasOperator ? '=' : isEditMode ? '保存' : '完成';

  const onClear = useCallback(() => onKeyPress('clear'), [onKeyPress]);
  const onAgain = useCallback(() => onKeyPress('again'), [onKeyPress]);
  const onDel = useCallback(() => onKeyPress('del'), [onKeyPress]);
  const onPlus = useCallback(() => onKeyPress('+'), [onKeyPress]);
  const onMinus = useCallback(() => onKeyPress('-'), [onKeyPress]);
  const onDone = useCallback(() => onKeyPress('done'), [onKeyPress]);

  return (
    <View style={styles.keypad}>
      <View style={styles.keypadLeft}>
        {KEY_ROWS.map((row, idx) => (
          <View key={idx} style={styles.keyRow}>
            {row.map(k => (
              <NumKey key={k} label={k} onPressKey={onKeyPress} />
            ))}
          </View>
        ))}
        <View style={styles.keyRow}>
          {isEditMode ? (
            <AppPressable
              accessibilityRole="button"
              accessibilityLabel="清零"
              onPress={onClear}
              style={[styles.keyBase, styles.keyFn, styles.keyFlexOne]}
              pressedStyle={styles.keyPressed}>
              <Text style={styles.keyAgainText}>清零</Text>
            </AppPressable>
          ) : (
            <AppPressable
              accessibilityRole="button"
              accessibilityLabel="再记一笔"
              onPress={onAgain}
              style={[styles.keyBase, styles.keyFn, styles.keyFlexOne]}
              pressedStyle={styles.keyPressed}>
              <Text style={styles.keyAgainText}>再记</Text>
            </AppPressable>
          )}
          <NumKey label="0" onPressKey={onKeyPress} />
          <NumKey label="." onPressKey={onKeyPress} />
        </View>
      </View>

      <View style={styles.keypadRight}>
        <AppPressable
          accessibilityRole="button"
          accessibilityLabel="删除一位"
          onPress={onDel}
          style={[styles.keyBase, styles.keyFn]}
          pressedStyle={styles.keyPressed}>
          <UiIcon name="backspace" size={24} color={colors.ink} />
        </AppPressable>

        {/* 加减运算快捷键 */}
        <View style={styles.opRow}>
          <AppPressable
            accessibilityRole="button"
            accessibilityLabel="加"
            onPress={onPlus}
            style={[styles.keyBase, styles.keyFn, styles.keyFlexOne]}
            pressedStyle={styles.keyPressed}>
            <NumText style={styles.keyOpText}>+</NumText>
          </AppPressable>
          <AppPressable
            accessibilityRole="button"
            accessibilityLabel="减"
            onPress={onMinus}
            style={[styles.keyBase, styles.keyFn, styles.keyFlexOne]}
            pressedStyle={styles.keyPressed}>
            <NumText style={styles.keyOpText}>−</NumText>
          </AppPressable>
        </View>

        <AppPressable
          accessibilityRole="button"
          accessibilityLabel={doneLabel}
          onPress={onDone}
          style={[
            styles.keyDoneOuter,
            isReady || hasOperator ? styles.keyDoneReadyShadow : null,
          ]}
          pressedStyle={styles.keyDonePressed}>
          {isReady || hasOperator ? (
            <LinearGradient
              colors={DONE_GRADIENT_COLORS}
              start={PEACH_GRADIENT_START}
              end={PEACH_GRADIENT_END}
              style={styles.keyDoneInner}>
              <Text
                style={[
                  styles.keyDoneTextReady,
                  hasOperator ? styles.keyDoneEqualText : null,
                ]}>
                {doneLabel}
              </Text>
            </LinearGradient>
          ) : (
            <View style={[styles.keyDoneInner, styles.keyDoneDisabled]}>
              <Text style={styles.keyDoneTextDisabled}>{doneLabel}</Text>
            </View>
          )}
        </AppPressable>
      </View>
    </View>
  );
}

export const RecordKeypad = React.memo(RecordKeypadInner);
RecordKeypad.displayName = 'RecordKeypad';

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
  opRow: {
    flexDirection: 'row',
    gap: 6,
  },
  keyFlexOne: {
    flex: 1,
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
  keyOpText: {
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
    shadowColor: colors.coral,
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
    color: colors.card,
  },
  keyDoneEqualText: {
    fontSize: 24,
  },
  keyDoneTextDisabled: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink3,
  },
  keyAgainText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
});
