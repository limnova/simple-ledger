import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import { categories, colors, layout, radius } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { fmtMoney } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { addDaysStr, MASK_TEXT, todayStr } from '../../utils/ledger';
import { CatIcon } from '../icons/CatIcon';
import { UiIcon } from '../icons/UiIcon';
import { AppPressable } from '../ui/AppPressable';
import { CircleButton } from '../ui/CircleButton';
import { NumText } from '../ui/NumText';
import { BaseSheet } from './BaseSheet';

export function RecordSheet() {
  const reducedMotion = useReducedMotion();

  const records = useLedgerStore(s => s.records);
  const privacy = useLedgerStore(s => s.privacy);
  const addRecord = useLedgerStore(s => s.addRecord);
  const updateRecord = useLedgerStore(s => s.updateRecord);

  const sheet = useUiStore(s => s.recordSheet);
  const closeRecordSheet = useUiStore(s => s.closeRecordSheet);
  const setRecordsMonth = useUiStore(s => s.setRecordsMonth);
  const setFlashRecordId = useUiStore(s => s.setFlashRecordId);
  const showToast = useUiStore(s => s.showToast);

  const [type, setType] = useState<RecordType>('expense');
  const [cat, setCat] = useState<string>(categories.expense[0].key);
  const [date, setDate] = useState<string>(todayStr());
  const [note, setNote] = useState<string>('');
  const [amountStr, setAmountStr] = useState<string>('0');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isNoteFocused, setIsNoteFocused] = useState(false);
  const noteInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidHide', () => {
      setIsNoteFocused(false);
      noteInputRef.current?.blur();
    });
    return () => sub.remove();
  }, []);

  const shakeX = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  useEffect(() => {
    if (!sheet.open) {
      setShowDatePicker(false);
      return;
    }
    const rec = sheet.editRecord;
    const nextType: RecordType = rec ? rec.type : 'expense';
    setType(nextType);
    setCat(rec ? rec.cat : categories[nextType][0].key);
    setAmountStr(
      rec ? String(rec.amount / 100).replace(/\.0+$/, '') : '0',
    );
    setDate(sheet.asCopy ? todayStr() : rec ? rec.date : todayStr());
    setNote(rec ? rec.note || '' : '');
    setShowDatePicker(false);
    setIsNoteFocused(false);
  }, [sheet]);

  // 历史常用备注推荐（最多 4 个）
  const suggestions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    const sorted = [...records].sort((a, b) => b.ts - a.ts);
    for (let i = 0; i < sorted.length && list.length < 4; i++) {
      const r = sorted[i];
      if (r.type === type && r.cat === cat && r.note && !seen.has(r.note)) {
        seen.add(r.note);
        list.push(r.note);
      }
    }
    return list;
  }, [cat, records, type]);

  const today = todayStr();
  const quickDates = useMemo(
    () => [
      { label: '今天', value: today },
      { label: '昨天', value: addDaysStr(today, -1) },
      { label: '前天', value: addDaysStr(today, -2) },
    ],
    [today],
  );

  const isReady = parseFloat(amountStr) > 0;

  const handleSwitchType = (nextType: RecordType) => {
    if (type === nextType) {
      return;
    }
    triggerHaptic('selection');
    setType(nextType);
    setCat(categories[nextType][0].key);
  };

  const triggerShake = () => {
    if (reducedMotion) {
      return;
    }
    shakeX.value = withSequence(
      withTiming(-6, { duration: 75 }),
      withTiming(5, { duration: 75 }),
      withTiming(-3, { duration: 75 }),
      withTiming(0, { duration: 75 }),
    );
  };

  const commit = (keepOpen: boolean) => {
    const val = parseFloat(amountStr);
    if (!(val > 0)) {
      triggerHaptic('notificationWarning');
      triggerShake();
      showToast('先输入金额哦');
      return;
    }

    const cents = Math.round(val * 100);
    const trimmedNote = note.trim();
    const targetDate = date || today;
    const [y, m] = targetDate.split('-').map(Number);

    triggerHaptic('notificationSuccess');

    if (sheet.mode === 'edit' && sheet.editRecord) {
      updateRecord(sheet.editRecord.id, {
        type,
        cat,
        amount: cents,
        date: targetDate,
        note: trimmedNote,
      });
      setFlashRecordId(sheet.editRecord.id);
      setRecordsMonth({ y, m });
      closeRecordSheet();
      showToast('已保存修改');
      return;
    }

    const created = addRecord({
      type,
      cat,
      amount: cents,
      date: targetDate,
      note: trimmedNote,
    });
    setFlashRecordId(created.id);
    setRecordsMonth({ y, m });

    const amtText = privacy ? MASK_TEXT : `¥${fmtMoney(cents)}`;
    if (keepOpen) {
      setAmountStr('0');
      setNote('');
      showToast(`已记 ${amtText} · 再记一笔`);
    } else {
      closeRecordSheet();
      showToast(`已记一笔 ${amtText}`);
    }
  };

  const handleKeyPress = (k: string) => {
    triggerHaptic('selection');
    if (k === 'done') {
      commit(false);
      return;
    }
    if (k === 'again') {
      commit(true);
      return;
    }

    setAmountStr(prev => {
      if (/^\d$/.test(k)) {
        const [intPart, decPart] = prev.split('.');
        if (decPart !== undefined) {
          return decPart.length < 2 ? prev + k : prev;
        }
        if (intPart === '0') {
          return k;
        }
        if (intPart.length < 7) {
          return prev + k;
        }
        return prev;
      }
      if (k === '.') {
        return prev.includes('.') ? prev : `${prev}.`;
      }
      if (k === 'del') {
        let next = prev.length > 1 ? prev.slice(0, -1) : '0';
        if (next.endsWith('.')) {
          next = next.slice(0, -1) || '0';
        }
        return next;
      }
      return prev;
    });
  };

  const handleDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (event.type === 'set' && selected) {
      const formatted = dayjs(selected).format('YYYY-MM-DD');
      setDate(formatted > today ? today : formatted);
    }
  };

  const catList = categories[type];

  return (
    <BaseSheet
      visible={sheet.open}
      onClose={() => {
        Keyboard.dismiss();
        setIsNoteFocused(false);
        closeRecordSheet();
      }}
      avoidKeyboard={isNoteFocused}
      maxHeightPct={0.96}>
      {/* 顶栏：支出/收入分段 + 关闭 */}
      <View style={styles.head}>
        <View style={styles.seg}>
          {(['expense', 'income'] as RecordType[]).map(t => {
            const active = type === t;
            return (
              <Pressable
                key={t}
                onPress={() => handleSwitchType(t)}
                style={[styles.segBtn, active && styles.segBtnActive]}>
                <Text
                  style={[
                    styles.segText,
                    active && {
                      color: t === 'expense' ? colors.expense : colors.income,
                    },
                  ]}>
                  {t === 'expense' ? '支出' : '收入'}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <CircleButton
          icon="x"
          variant="fill"
          accessibilityLabel="关闭"
          onPress={closeRecordSheet}
        />
      </View>

      {/* 5 列分类网格 */}
      <ScrollView
        style={styles.catGridWrap}
        showsVerticalScrollIndicator={false}>
        <View style={styles.catGrid}>
          {catList.map(c => {
            const selected = c.key === cat;
            return (
              <AppPressable
                key={c.key}
                onPress={() => {
                  triggerHaptic('selection');
                  setCat(c.key);
                }}
                style={styles.catBtn}
                pressedStyle={{ transform: [{ scale: 0.94 }] }}>
                <View
                  style={[
                    styles.catCircle,
                    selected && {
                      backgroundColor: c.fill,
                      borderWidth: 2,
                      borderColor: c.color,
                    },
                  ]}>
                  <CatIcon
                    name={c.icon}
                    color={c.color}
                    fill={c.fill}
                    size={32}
                  />
                </View>
                <Text
                  style={[
                    styles.catLabel,
                    selected && { color: c.color },
                  ]}>
                  {c.name}
                </Text>
              </AppPressable>
            );
          })}
        </View>
      </ScrollView>

      {/* 日期快捷选择 */}
      <View style={styles.datesRow}>
        {quickDates.map(qd => {
          const active = date === qd.value;
          return (
            <Pressable
              key={qd.label}
              onPress={() => {
                triggerHaptic('selection');
                setDate(qd.value);
              }}
              style={[styles.dateChip, active && styles.dateChipActive]}>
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
          onPress={() => setShowDatePicker(prev => !prev)}
          style={styles.datePill}>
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
          onChange={handleDateChange}
        />
      ) : null}

      {/* 备注输入 */}
      <View style={styles.metaRow}>
        <TextInput
          ref={noteInputRef}
          value={note}
          onChangeText={setNote}
          onFocus={() => setIsNoteFocused(true)}
          onBlur={() => setIsNoteFocused(false)}
          onSubmitEditing={() => {
            setIsNoteFocused(false);
            Keyboard.dismiss();
          }}
          returnKeyType="done"
          maxLength={30}
          placeholder="点击写备注…"
          placeholderTextColor={colors.ink3}
          style={styles.noteInput}
        />
        {isNoteFocused ? (
          <AppPressable
            onPress={() => {
              setIsNoteFocused(false);
              Keyboard.dismiss();
            }}
            style={styles.noteDoneBtn}
            pressedStyle={{ opacity: 0.8 }}>
            <Text style={styles.noteDoneText}>完成</Text>
          </AppPressable>
        ) : null}
      </View>

      {/* 历史常用备注推荐 */}
      {suggestions.length > 0 ? (
        <View style={styles.suggestRow}>
          {suggestions.map(s => (
            <AppPressable
              key={s}
              onPress={() => {
                triggerHaptic('selection');
                setNote(s);
              }}
              style={styles.suggestChip}
              pressedStyle={{ transform: [{ scale: 0.95 }] }}>
              <Text style={styles.suggestText}>{s}</Text>
            </AppPressable>
          ))}
        </View>
      ) : null}

      {/* 金额显示 */}
      <Animated.View style={[styles.amountDisplay, shakeStyle]}>
        <NumText style={styles.amountCur}>¥</NumText>
        <NumText style={styles.amountVal} numberOfLines={1}>
          {amountStr}
        </NumText>
      </Animated.View>

      {/* 4 行自绘键盘（输入备注时自动折叠避让系统输入法） */}
      {!isNoteFocused ? (
        <View style={styles.keypad}>
        <View style={styles.keypadLeft}>
          <View style={styles.keyRow}>
            {['7', '8', '9'].map(k => (
              <NumKey key={k} label={k} onPress={() => handleKeyPress(k)} />
            ))}
          </View>
          <View style={styles.keyRow}>
            {['4', '5', '6'].map(k => (
              <NumKey key={k} label={k} onPress={() => handleKeyPress(k)} />
            ))}
          </View>
          <View style={styles.keyRow}>
            {['1', '2', '3'].map(k => (
              <NumKey key={k} label={k} onPress={() => handleKeyPress(k)} />
            ))}
          </View>
          <View style={styles.keyRow}>
            <NumKey label="0" flex={2.06} onPress={() => handleKeyPress('0')} />
            <NumKey label="." flex={1} onPress={() => handleKeyPress('.')} />
          </View>
        </View>

        <View style={styles.keypadRight}>
          <AppPressable
            accessibilityRole="button"
            accessibilityLabel="删除一位"
            onPress={() => handleKeyPress('del')}
            style={[styles.keyBase, styles.keyFn]}
            pressedStyle={styles.keyPressed}>
            <UiIcon name="backspace" size={20} color={colors.ink} />
          </AppPressable>

          <AppPressable
            accessibilityRole="button"
            accessibilityLabel={sheet.mode === 'edit' ? '保存' : '完成'}
            onPress={() => handleKeyPress('done')}
            style={[styles.keyDoneOuter, isReady && styles.keyDoneReadyShadow]}
            pressedStyle={{ transform: [{ scale: 0.97 }] }}>
            {isReady ? (
              <LinearGradient
                colors={[colors.peach2, colors.coral]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.keyDoneInner}>
                <Text style={styles.keyDoneTextReady}>
                  {sheet.mode === 'edit' ? '保存' : '完成'}
                </Text>
              </LinearGradient>
            ) : (
              <View style={[styles.keyDoneInner, styles.keyDoneDisabled]}>
                <Text style={styles.keyDoneTextDisabled}>
                  {sheet.mode === 'edit' ? '保存' : '完成'}
                </Text>
              </View>
            )}
          </AppPressable>

          <AppPressable
            accessibilityRole="button"
            accessibilityLabel="再记一笔"
            onPress={() => handleKeyPress('again')}
            style={[styles.keyBase, styles.keyFn]}
            pressedStyle={styles.keyPressed}>
            <Text style={styles.keyAgainText}>再记</Text>
          </AppPressable>
        </View>
      </View>
      ) : null}
    </BaseSheet>
  );
}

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

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  seg: {
    flexDirection: 'row',
    height: layout.segHeight,
    backgroundColor: colors.fill,
    borderRadius: radius.pill,
    padding: 4,
  },
  segBtn: {
    height: 28,
    paddingHorizontal: 20,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segBtnActive: {
    backgroundColor: colors.card,
    shadowColor: '#2b2a33',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  segText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  catGridWrap: {
    maxHeight: 168,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 6,
  },
  catBtn: {
    width: '20%',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
  },
  catCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
  },
  datesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  dateChip: {
    height: layout.chipHeight,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateChipActive: {
    backgroundColor: colors.peachBg,
  },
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
    gap: 6,
    height: layout.chipHeight,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.fill,
  },
  datePillText: {
    fontSize: 12,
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
  noteDoneText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.coral,
  },
  suggestRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  suggestChip: {
    height: 28,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.peachBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.coral,
  },
  amountDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'flex-end',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  amountCur: {
    fontSize: 20,
    color: colors.ink2,
  },
  amountVal: {
    fontSize: 40,
    lineHeight: 42,
    color: colors.ink,
    letterSpacing: 0.5,
  },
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
