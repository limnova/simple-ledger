import { useCallback } from 'react';
import { catOf } from '../domain/categories';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import type { LedgerRecord } from '../types/ledger';
import { fmtMoney } from '../utils/format';
import { triggerHaptic } from '../utils/haptics';
import { MASK_TEXT } from '../utils/ledger';

/**
 * 删除账单并弹出带「撤销」的 Toast。
 * 流水页左滑删除与详情面板删除共用同一套文案与恢复逻辑。
 */
export function useDeleteRecordWithUndo() {
  const privacy = useLedgerStore(s => s.privacy);
  const customCategories = useLedgerStore(s => s.customCategories);
  const deleteRecord = useLedgerStore(s => s.deleteRecord);
  const restoreRecord = useLedgerStore(s => s.restoreRecord);
  const setFlashRecordId = useUiStore(s => s.setFlashRecordId);
  const showToast = useUiStore(s => s.showToast);

  return useCallback(
    (record: LedgerRecord) => {
      const removed = deleteRecord(record.id);
      if (!removed) {
        return;
      }
      triggerHaptic('impactMedium');
      const cat = catOf(removed.record.type, removed.record.cat, customCategories);
      const amtLabel = privacy
        ? MASK_TEXT
        : `¥${fmtMoney(removed.record.amount)}`;
      showToast(`已删除「${cat.name} ${amtLabel}」`, {
        onUndo: () => {
          restoreRecord(removed.record, removed.index);
          setFlashRecordId(removed.record.id);
          showToast('已恢复这笔账单');
        },
      });
    },
    [
      customCategories,
      deleteRecord,
      privacy,
      restoreRecord,
      setFlashRecordId,
      showToast,
    ],
  );
}
