import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { colors, layout, radius } from '../../../theme/tokens';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';
import { NumText } from '../../ui/NumText';
import type { QuickDateOption } from './useRecordForm';

interface RecordMetaInputsProps {
  date: string;
  quickDates: QuickDateOption[];
  showDatePicker: boolean;
  note: string;
  isNoteFocused: boolean;
  suggestions: string[];
  noteInputRef: React.RefObject<React.ComponentRef<typeof TextInput> | null>;
  onSelectDate: (value: string) => void;
  onToggleDatePicker: () => void;
  onDateChange: (event: DateTimePickerEvent, selected?: Date) => void;
  onChangeNote: (value: string) => void;
  onFocusNote: () => void;
  onBlurNote: () => void;
  onDismissNote: () => void;
  onSelectSuggestion: (text: string) => void;
}

export function RecordMetaInputs({
  date,
  quickDates,
  showDatePicker,
  note,
  isNoteFocused,
  suggestions,
  noteInputRef,
  onSelectDate,
  onToggleDatePicker,
  onDateChange,
  onChangeNote,
  onFocusNote,
  onBlurNote,
  onDismissNote,
  onSelectSuggestion,
}: RecordMetaInputsProps) {
  const { width, fontScale } = useWindowDimensions();
  const compact = width / fontScale < 360;
  return (
    <>
      {/* 日期快捷选择 */}
      <View style={styles.datesRow}>
        {quickDates.map(qd => {
          const active = date === qd.value;
          return (
            <Pressable
              key={qd.label}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              hitSlop={layout.hitSlop}
              onPress={() => onSelectDate(qd.value)}
              style={[
                styles.dateChip,
                compact && styles.compactChip,
                active && styles.dateChipActive,
              ]}>
              <Text
                style={[
                  styles.dateChipText,
                  active && styles.dateChipTextActive,
                ]}>
                {qd.label}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          onPress={onToggleDatePicker}
          accessibilityRole="button"
          accessibilityLabel={`选择日期，当前 ${date}`}
          hitSlop={layout.hitSlop}
          style={[styles.datePill, compact && styles.compactChip]}>
          <UiIcon name="calendar-day" size={16} color={colors.ink2} />
          <NumText style={styles.datePillText}>{date}</NumText>
        </Pressable>
      </View>

      {showDatePicker ? (
        <DateTimePicker
          value={dayjs(date).toDate()}
          mode="date"
          maximumDate={new Date()}
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={onDateChange}
        />
      ) : null}

      {/* 备注输入 */}
      <View style={styles.metaRow}>
        <TextInput
          ref={noteInputRef}
          value={note}
          onChangeText={onChangeNote}
          onFocus={onFocusNote}
          onBlur={onBlurNote}
          onSubmitEditing={onDismissNote}
          returnKeyType="done"
          maxLength={30}
          placeholder="点击写备注…"
          placeholderTextColor={colors.ink3}
          style={styles.noteInput}
        />
        {isNoteFocused ? (
          <AppPressable
            onPress={onDismissNote}
            style={styles.noteDoneBtn}
            pressedStyle={styles.noteDonePressed}>
            <Text style={styles.noteDoneText}>完成</Text>
          </AppPressable>
        ) : null}
      </View>

      {/* 历史常用备注推荐（单行横向滑动，不挤占键盘空间） */}
      {suggestions.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.suggestRow}>
          {suggestions.map(s => (
            <AppPressable
              key={s}
              onPress={() => onSelectSuggestion(s)}
              style={styles.suggestChip}
              pressedStyle={styles.suggestPressed}>
              <Text style={styles.suggestText}>{s}</Text>
            </AppPressable>
          ))}
        </ScrollView>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  datesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  dateChip: {
    minHeight: layout.circSize,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateChipActive: {
    backgroundColor: colors.peachBg,
  },
  compactChip: { paddingHorizontal: 8 },
  dateChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  dateChipTextActive: {
    color: colors.coral,
  },
  datePill: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: layout.circSize,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.fill,
  },
  datePillText: {
    fontSize: 14,
    color: colors.ink2,
    fontFamily: 'BarlowSemiCondensed-Medium',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  noteInput: {
    flex: 1,
    height: layout.buttonHeight,
    backgroundColor: colors.bg,
    borderRadius: radius.ctrl,
    paddingHorizontal: 16,
    fontSize: 14,
    color: colors.ink,
  },
  noteDoneBtn: {
    height: layout.buttonHeight,
    paddingHorizontal: 14,
    borderRadius: radius.ctrl,
    backgroundColor: colors.peachBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteDonePressed: {
    opacity: 0.8,
  },
  noteDoneText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.coral,
  },
  suggestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 2,
  },
  suggestChip: {
    height: 28,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.peachBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestPressed: {
    transform: [{ scale: 0.95 }],
  },
  suggestText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.coral,
  },
});
