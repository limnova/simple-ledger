import { useEffect, useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { catOf } from '../../../domain/categories';
import { useTodayKey } from '../../../hooks/useTodayKey';
import { parseRecordText } from '../../../services/aiRecordParser';
import { useAiConfigStore } from '../../../store/useAiConfigStore';
import { useLedgerStore } from '../../../store/useLedgerStore';
import { useUiStore } from '../../../store/useUiStore';
import { fmtMoney } from '../../../utils/format';
import { triggerHaptic } from '../../../utils/haptics';
import { MASK_TEXT } from '../../../utils/ledger';

/**
 * 「AI 一句话记账」：解析成功后直接写入账单并关闭面板。
 * 手写请求序号，避免用户关闭面板后旧请求的结果仍然落账。
 */
export function useAiQuickAdd() {
  const { today } = useTodayKey();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const requestSeqRef = useRef(0);

  const sheetOpen = useUiStore(s => s.recordSheet.open);
  const addRecord = useLedgerStore(s => s.addRecord);
  const deleteRecord = useLedgerStore(s => s.deleteRecord);
  const customCategories = useLedgerStore(s => s.customCategories);
  const privacy = useLedgerStore(s => s.privacy);
  const baseUrl = useAiConfigStore(s => s.baseUrl);
  const apiKey = useAiConfigStore(s => s.apiKey);
  const model = useAiConfigStore(s => s.model);
  const setFlashRecordId = useUiStore(s => s.setFlashRecordId);
  const setRecordsMonth = useUiStore(s => s.setRecordsMonth);
  const closeRecordSheet = useUiStore(s => s.closeRecordSheet);
  const showToast = useUiStore(s => s.showToast);

  const isConfigured = apiKey.trim().length > 0;

  useEffect(() => {
    if (sheetOpen) {
      return;
    }
    requestSeqRef.current += 1;
    setText('');
    setLoading(false);
    setInputFocused(false);
  }, [sheetOpen]);

  const handleFocus = () => setInputFocused(true);
  const handleBlur = () => setInputFocused(false);

  const handleSubmit = async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      showToast('先用一句话描述这笔账');
      return;
    }
    if (!isConfigured) {
      showToast('请先配置 AI 服务');
      return;
    }
    if (loading) {
      return;
    }

    const seq = requestSeqRef.current + 1;
    requestSeqRef.current = seq;
    Keyboard.dismiss();
    setInputFocused(false);
    setLoading(true);

    try {
      const result = await parseRecordText({
        text: trimmed,
        config: { baseUrl, apiKey, model },
        customCategories,
      });
      if (seq !== requestSeqRef.current) {
        return;
      }
      if (!result.ok) {
        showToast(result.message, { duration: 3200 });
        return;
      }

      const { type, cat, amount, note } = result.draft;
      const created = addRecord({ type, cat, amount, date: today, note });
      const [y, m] = today.split('-').map(Number);
      setFlashRecordId(created.id);
      setRecordsMonth({ y, m });
      setText('');
      closeRecordSheet();
      triggerHaptic('notificationSuccess');

      const catName = catOf(type, cat, customCategories).name;
      const amountText = privacy ? MASK_TEXT : `¥${fmtMoney(amount)}`;
      showToast(`AI 已记一笔 ${amountText} · ${catName}`, {
        undoLabel: '撤销',
        onUndo: () => {
          if (deleteRecord(created.id)) {
            showToast('已撤销这笔 AI 记账');
          }
        },
      });
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  };

  return {
    text,
    setText,
    loading,
    inputFocused,
    isConfigured,
    handleFocus,
    handleBlur,
    handleSubmit,
  };
}
