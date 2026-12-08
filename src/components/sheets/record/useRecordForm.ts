import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Platform, type TextInput } from 'react-native';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { useTodayKey } from '../../../hooks/useTodayKey';
import { useLedgerStore } from '../../../store/useLedgerStore';
import { useUiStore } from '../../../store/useUiStore';
import { categories } from '../../../domain/categories';
import type { LedgerRecord, RecordType } from '../../../types/ledger';
import {
  applyAmountKey,
  centsToAmountStr,
  evaluateAmountExpr,
} from '../../../utils/amountExpr';
import { fmtMoney } from '../../../utils/format';
import { triggerHaptic } from '../../../utils/haptics';
import { addDaysStr, MASK_TEXT } from '../../../utils/ledger';

export { applyAmountKey };

export interface QuickDateOption {
  label: string;
  value: string;
}

/**
 * 基于使用频次与最近使用时间排序，并按当前输入实时过滤备注推荐（最多 5 条）。
 */
export function buildNoteSuggestions(
  records: readonly LedgerRecord[],
  type: RecordType,
  cat: string,
  query: string,
  limit = 5,
): string[] {
  const stats = new Map<string, { count: number; lastTs: number }>();
  const trimmedQuery = query.trim().toLowerCase();

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    if (r.type !== type || r.cat !== cat) {
      continue;
    }
    const cleanNote = r.note.trim();
    if (!cleanNote) {
      continue;
    }
    if (trimmedQuery && !cleanNote.toLowerCase().includes(trimmedQuery)) {
      continue;
    }
    if (trimmedQuery && cleanNote.toLowerCase() === trimmedQuery) {
      continue;
    }
    const prev = stats.get(cleanNote);
    if (prev) {
      prev.count += 1;
      if (r.ts > prev.lastTs) {
        prev.lastTs = r.ts;
      }
    } else {
      stats.set(cleanNote, { count: 1, lastTs: r.ts });
    }
  }

  return [...stats.entries()]
    .sort((a, b) => b[1].count - a[1].count || b[1].lastTs - a[1].lastTs)
    .slice(0, limit)
    .map(([text]) => text);
}

interface UseRecordFormOptions {
  onEmptyAmount: () => void;
}

export function useRecordForm({ onEmptyAmount }: UseRecordFormOptions) {
  const { today } = useTodayKey();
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
  const [date, setDate] = useState<string>(today);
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
    setAmountStr(rec ? centsToAmountStr(rec.amount) : '0');
    setDate(sheet.asCopy ? today : rec ? rec.date : today);
    setNote(rec ? rec.note || '' : '');
    setShowDatePicker(false);
    setIsNoteFocused(false);
  }, [sheet, today]);

  const suggestions = useMemo(
    () => buildNoteSuggestions(records, type, cat, note, 5),
    [cat, note, records, type],
  );

  const quickDates = useMemo<QuickDateOption[]>(
    () => [
      { label: '今天', value: today },
      { label: '昨天', value: addDaysStr(today, -1) },
      { label: '前天', value: addDaysStr(today, -2) },
    ],
    [today],
  );

  const exprEval = useMemo(() => evaluateAmountExpr(amountStr), [amountStr]);
  const isReady = (exprEval.cents ?? 0) > 0;
  const hasOperator = exprEval.hasOperator;
  const previewCents = hasOperator ? exprEval.cents : null;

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
    if (!showDatePicker) {
      Keyboard.dismiss();
      setIsNoteFocused(false);
    }
    setShowDatePicker(!showDatePicker);
  };

  const handleDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (event.type === 'set' && selected) {
      triggerHaptic('selection');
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
    const { cents } = evaluateAmountExpr(amountStr);
    if (!cents || cents <= 0) {
      triggerHaptic('notificationWarning');
      onEmptyAmount();
      showToast('先输入金额哦');
      return;
    }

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
      showToast(`已记一笔 ${amtText} · 继续记`);
    } else {
      closeRecordSheet();
      showToast(`已记一笔 ${amtText}`);
    }
  };

  const handleKeyPress = (k: string) => {
    triggerHaptic('selection');
    if (k === 'done') {
      if (hasOperator) {
        setAmountStr(prev => applyAmountKey(prev, '='));
        return;
      }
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
    hasOperator,
    previewCents,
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
