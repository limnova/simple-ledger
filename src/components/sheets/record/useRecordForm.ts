import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Platform, type TextInput } from 'react-native';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { useTodayKey } from '../../../hooks/useTodayKey';
import { useLedgerStore } from '../../../store/useLedgerStore';
import { useUiStore } from '../../../store/useUiStore';
import { categories } from '../../../theme/tokens';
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

const EMPTY_SUGGESTIONS: string[] = [];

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
    if (trimmedQuery) {
      const lowerNote = cleanNote.toLowerCase();
      if (!lowerNote.includes(trimmedQuery) || lowerNote === trimmedQuery) {
        continue;
      }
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
  const addRecord = useLedgerStore(s => s.addRecord);
  const updateRecord = useLedgerStore(s => s.updateRecord);

  const sheet = useUiStore(s => s.recordSheet);
  const closeRecordSheet = useUiStore(s => s.closeRecordSheet);
  const setRecordsMonth = useUiStore(s => s.setRecordsMonth);
  const setFlashRecordId = useUiStore(s => s.setFlashRecordId);
  const showToast = useUiStore(s => s.showToast);

  const [type, setType] = useState<RecordType>(() => {
    const rec = sheet.editRecord;
    return rec?.type ?? sheet.preset?.type ?? 'expense';
  });
  const [cat, setCat] = useState<string>(() => {
    const rec = sheet.editRecord;
    const initType = rec?.type ?? sheet.preset?.type ?? 'expense';
    return rec?.cat ?? sheet.preset?.cat ?? categories[initType][0].key;
  });
  const [date, setDate] = useState<string>(() => {
    const rec = sheet.editRecord;
    return sheet.asCopy ? today : rec ? rec.date : today;
  });
  const [note, setNote] = useState<string>(() => sheet.editRecord?.note || '');
  const [amountStr, setAmountStr] = useState<string>(() =>
    sheet.editRecord ? centsToAmountStr(sheet.editRecord.amount) : '0',
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isNoteFocused, setIsNoteFocused] = useState(false);
  const noteInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (!sheet.open) {
      return;
    }
    const sub = Keyboard.addListener('keyboardDidHide', () => {
      setIsNoteFocused(false);
      noteInputRef.current?.blur();
    });
    return () => sub.remove();
  }, [sheet.open]);

  useEffect(() => {
    if (!sheet.open) {
      setShowDatePicker(false);
      return;
    }
    const rec = sheet.editRecord;
    const nextType = rec?.type ?? sheet.preset?.type ?? 'expense';
    setType(nextType);
    setCat(rec?.cat ?? sheet.preset?.cat ?? categories[nextType][0].key);
    setAmountStr(rec ? centsToAmountStr(rec.amount) : '0');
    setDate(sheet.asCopy ? today : rec ? rec.date : today);
    setNote(rec ? rec.note || '' : '');
    setShowDatePicker(false);
    setIsNoteFocused(false);
  }, [sheet, today]);

  const suggestions = useMemo(
    () =>
      sheet.open
        ? buildNoteSuggestions(records, type, cat, note, 5)
        : EMPTY_SUGGESTIONS,
    [cat, note, records, sheet.open, type],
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

  const handleSwitchType = useCallback((nextType: RecordType) => {
    setType(prev => {
      if (prev === nextType) {
        return prev;
      }
      triggerHaptic('selection');
      setCat(categories[nextType][0].key);
      return nextType;
    });
  }, []);

  const handleSelectCat = useCallback((nextCat: string) => {
    triggerHaptic('selection');
    setCat(nextCat);
  }, []);

  const handleSelectDate = useCallback((nextDate: string) => {
    triggerHaptic('selection');
    setDate(nextDate);
  }, []);

  const handleSelectSuggestion = useCallback((text: string) => {
    triggerHaptic('selection');
    setNote(text);
  }, []);

  const handleToggleDatePicker = useCallback(() => {
    setShowDatePicker(prev => !prev);
  }, []);

  const handleDateChange = useCallback(
    (event: DateTimePickerEvent, selected?: Date) => {
      if (Platform.OS === 'android') {
        setShowDatePicker(false);
      }
      if (event.type === 'set' && selected) {
        const formatted = dayjs(selected).format('YYYY-MM-DD');
        setDate(formatted > today ? today : formatted);
      }
    },
    [today],
  );

  const handleFocusNote = useCallback(() => {
    setIsNoteFocused(true);
  }, []);

  const handleBlurNote = useCallback(() => {
    setIsNoteFocused(false);
  }, []);

  const handleDismissNote = useCallback(() => {
    setIsNoteFocused(false);
    Keyboard.dismiss();
  }, []);

  const handleCloseSheet = useCallback(() => {
    Keyboard.dismiss();
    setIsNoteFocused(false);
    closeRecordSheet();
  }, [closeRecordSheet]);

  const commit = useCallback(
    (keepOpen: boolean) => {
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

      const fields = {
        type,
        cat,
        amount: cents,
        date: targetDate,
        note: trimmedNote,
      };
      const editing = sheet.mode === 'edit' ? sheet.editRecord : null;
      if (editing) {
        updateRecord(editing.id, fields);
      }
      const saved = editing ?? addRecord(fields);
      triggerHaptic('notificationSuccess');
      setFlashRecordId(saved.id);
      const { recordsRange } = useUiStore.getState();
      if (
        !recordsRange ||
        targetDate < recordsRange.start ||
        targetDate > recordsRange.end
      ) {
        setRecordsMonth({ y, m });
      }
      if (editing) {
        closeRecordSheet();
        showToast('已保存修改');
        return;
      }
      const { privacy } = useLedgerStore.getState();
      const amtText = privacy ? MASK_TEXT : `¥${fmtMoney(cents)}`;
      if (keepOpen) {
        setAmountStr('0');
        setNote('');
        showToast(`已记 ${amtText} · 再记一笔`);
      } else {
        closeRecordSheet();
        showToast(`已记一笔 ${amtText}`);
      }
    },
    [
      addRecord,
      amountStr,
      cat,
      closeRecordSheet,
      date,
      note,
      onEmptyAmount,
      setFlashRecordId,
      setRecordsMonth,
      sheet.editRecord,
      sheet.mode,
      showToast,
      today,
      type,
      updateRecord,
    ],
  );

  // 通过 ref 保持 handleKeyPress 引用恒定，防止每次按键触发 RecordKeypad 重渲染
  const commitRef = useRef(commit);
  commitRef.current = commit;
  const hasOperatorRef = useRef(hasOperator);
  hasOperatorRef.current = hasOperator;

  const handleKeyPress = useCallback((k: string) => {
    triggerHaptic('selection');
    if (k === 'done') {
      if (hasOperatorRef.current) {
        setAmountStr(prev => applyAmountKey(prev, '='));
        return;
      }
      commitRef.current(false);
      return;
    }
    if (k === 'again') {
      commitRef.current(true);
      return;
    }
    setAmountStr(prev => applyAmountKey(prev, k));
  }, []);

  return {
    sheet,
    today,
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
    handleFocusNote,
    handleBlurNote,
    handleDismissNote,
    handleKeyPress,
  };
}
