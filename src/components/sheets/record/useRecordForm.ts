import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Platform, type TextInput } from 'react-native';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { useLedgerStore } from '../../../store/useLedgerStore';
import { useUiStore } from '../../../store/useUiStore';
import { categories } from '../../../theme/tokens';
import type { RecordType } from '../../../types/ledger';
import { fmtMoney } from '../../../utils/format';
import { triggerHaptic } from '../../../utils/haptics';
import { addDaysStr, MASK_TEXT, todayStr } from '../../../utils/ledger';

export interface QuickDateOption {
  label: string;
  value: string;
}

export function applyAmountKey(prev: string, k: string): string {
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
}

interface UseRecordFormOptions {
  onEmptyAmount: () => void;
}

export function useRecordForm({ onEmptyAmount }: UseRecordFormOptions) {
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

  useEffect(() => {
    if (!sheet.open) {
      setShowDatePicker(false);
      return;
    }
    const rec = sheet.editRecord;
    const nextType: RecordType = rec ? rec.type : 'expense';
    setType(nextType);
    setCat(rec ? rec.cat : categories[nextType][0].key);
    setAmountStr(rec ? String(rec.amount / 100).replace(/\.0+$/, '') : '0');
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
  const quickDates = useMemo<QuickDateOption[]>(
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

  const handleSelectCat = (nextCat: string) => {
    triggerHaptic('selection');
    setCat(nextCat);
  };

  const handleSelectDate = (nextDate: string) => {
    triggerHaptic('selection');
    setDate(nextDate);
  };

  const handleSelectSuggestion = (text: string) => {
    triggerHaptic('selection');
    setNote(text);
  };

  const handleToggleDatePicker = () => {
    setShowDatePicker(prev => !prev);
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

  const handleDismissNote = () => {
    setIsNoteFocused(false);
    Keyboard.dismiss();
  };

  const handleCloseSheet = () => {
    Keyboard.dismiss();
    setIsNoteFocused(false);
    closeRecordSheet();
  };

  const commit = (keepOpen: boolean) => {
    const val = parseFloat(amountStr);
    if (!(val > 0)) {
      triggerHaptic('notificationWarning');
      onEmptyAmount();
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
    setAmountStr(prev => applyAmountKey(prev, k));
  };

  return {
    sheet,
    type,
    cat,
    date,
    note,
    amountStr,
    showDatePicker,
    isNoteFocused,
    isReady,
    suggestions,
    quickDates,
    noteInputRef,
    setNote,
    setIsNoteFocused,
    closeRecordSheet,
    handleCloseSheet,
    handleSwitchType,
    handleSelectCat,
    handleSelectDate,
    handleSelectSuggestion,
    handleToggleDatePicker,
    handleDateChange,
    handleDismissNote,
    handleKeyPress,
  };
}
