import React from 'react';
import { Platform, ScrollView, Text, TextInput, View } from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { colors } from '../../../theme/tokens';
import { cn } from '../../../utils/cn';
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
  return (
    <>
      {/* 日期快捷选择 */}
      <View className="flex-row items-center gap-s2 px-s4 pt-s1 pb-s2">
        {quickDates.map(qd => {
          const active = date === qd.value;
          return (
            <AppPressable
              key={qd.label}
              onPress={() => onSelectDate(qd.value)}
              hitSlop={{ top: 6, bottom: 6 }}
              accessibilityState={{ selected: active }}
              className={cn(
                'h-chip px-s3 rounded-pill bg-fill items-center justify-center',
                active && 'bg-peach-bg',
              )}
              pressedClassName="opacity-80">
              <Text
                className={cn(
                  'text-[14px] font-medium text-ink-2',
                  active && 'text-coral',
                )}>
                {qd.label}
              </Text>
            </AppPressable>
          );
        })}

        <AppPressable
          onPress={onToggleDatePicker}
          accessibilityLabel={`选择日期，当前 ${date}`}
          hitSlop={{ top: 6, bottom: 6 }}
          accessibilityState={{ expanded: showDatePicker }}
          className="ml-auto flex-row items-center gap-[6px] h-chip px-s3 rounded-pill bg-fill"
          pressedClassName="opacity-80">
          <UiIcon name="calendar-day" size={16} color={colors.ink2} />
          <NumText className="text-[12px] text-ink-2 font-num-medium">{date}</NumText>
        </AppPressable>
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
      <View className="flex-row items-center gap-s2 px-s4 py-s1">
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
          className="flex-1 h-btn bg-bg rounded-ctrl px-s4 text-[14px] text-ink"
        />
        {isNoteFocused ? (
          <AppPressable
            onPress={onDismissNote}
            className="h-btn px-[14px] rounded-ctrl bg-peach-bg items-center justify-center"
            pressedClassName="opacity-80">
            <Text className="text-[14px] font-semibold text-coral">完成</Text>
          </AppPressable>
        ) : null}
      </View>

      {/* 历史常用备注推荐（单行横向滑动，不挤占键盘空间） */}
      {suggestions.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="flex-row items-center gap-s2 px-s4 pt-[6px] pb-[2px]">
          {suggestions.map(s => (
            <AppPressable
              key={s}
              onPress={() => onSelectSuggestion(s)}
              className="h-7 px-s3 rounded-pill bg-peach-bg items-center justify-center"
              pressedClassName="scale-[0.95]">
              <Text className="text-[12px] font-medium text-coral">{s}</Text>
            </AppPressable>
          ))}
        </ScrollView>
      ) : null}
    </>
  );
}
