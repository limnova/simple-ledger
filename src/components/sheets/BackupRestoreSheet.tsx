import React, { useCallback, useMemo, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';
import {
  useLedgerStore,
  type BackupImportMode,
} from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import { colors } from '../../theme/tokens';
import { exportBackupJson, parseBackupJson } from '../../utils/exportData';
import { triggerHaptic } from '../../utils/haptics';
import { BaseSheet } from './BaseSheet';
import {
  BackupExportSection,
  BackupRestoreSection,
} from './backup/BackupSections';

function BackupRestoreContent({ onClose }: { onClose: () => void }) {
  const showConfirm = useUiStore(s => s.showConfirm);
  const showToast = useUiStore(s => s.showToast);

  const recordCount = useLedgerStore(s => s.records.length);
  const importBackup = useLedgerStore(s => s.importBackup);

  const [rawJson, setRawJson] = useState('');
  const [mode, setMode] = useState<BackupImportMode>('merge');
  const [exporting, setExporting] = useState(false);

  const parsed = useMemo(() => {
    if (!rawJson.trim()) {
      return null;
    }
    return parseBackupJson(rawJson);
  }, [rawJson]);

  const handleExport = useCallback(async () => {
    if (exporting) {
      return;
    }
    setExporting(true);
    try {
      const { records, budgets, privacy, customCategories } =
        useLedgerStore.getState();
      await exportBackupJson({ records, budgets, privacy, customCategories });
      triggerHaptic('notificationSuccess');
      showToast(`已导出完整备份（${records.length} 笔账单）`);
    } catch {
      showToast('导出备份失败，请稍后重试');
    } finally {
      setExporting(false);
    }
  }, [exporting, showToast]);

  const handleRestore = useCallback(() => {
    if (!parsed || !parsed.ok) {
      showToast(parsed ? parsed.error : '请先粘贴备份 JSON 内容');
      return;
    }
    const backupData = parsed.data;
    const customCount =
      backupData.customCategories.expense.length +
      backupData.customCategories.income.length;

    const executeImport = () => {
      const result = importBackup(backupData, mode);
      triggerHaptic('notificationSuccess');
      setRawJson('');
      onClose();
      showToast(
        mode === 'replace'
          ? `已覆盖恢复 ${result.totalRecords} 笔账单`
          : `已合并导入，新增 ${result.addedRecords} 笔账单`,
      );
    };

    const existingCount = useLedgerStore.getState().records.length;
    if (mode === 'replace' && existingCount > 0) {
      showConfirm({
        title: '确认覆盖当前数据？',
        text: `将清空本机现有 ${existingCount} 笔账单，并恢复为备份中的 ${backupData.records.length} 笔账单与 ${customCount} 个自定义分类。`,
        confirmLabel: '确认覆盖',
        onConfirm: executeImport,
      });
      return;
    }

    executeImport();
  }, [importBackup, mode, onClose, parsed, showConfirm, showToast]);

  return (
    <>
      <BaseSheet.Header title="备份与恢复" onClose={onClose} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <BackupExportSection
          recordCount={recordCount}
          exporting={exporting}
          onExport={handleExport}
        />
        <View style={styles.divider} />
        <BackupRestoreSection
          rawJson={rawJson}
          parsed={parsed}
          mode={mode}
          onChangeJson={setRawJson}
          onChangeMode={setMode}
          onRestore={handleRestore}
        />
      </ScrollView>
    </>
  );
}

export function BackupRestoreSheet() {
  const open = useUiStore(s => s.backupSheetOpen);
  const closeBackupSheet = useUiStore(s => s.closeBackupSheet);

  const handleClose = useCallback(() => {
    Keyboard.dismiss();
    closeBackupSheet();
  }, [closeBackupSheet]);

  return (
    <BaseSheet visible={open} onClose={handleClose} avoidKeyboard>
      <BackupRestoreContent onClose={handleClose} />
    </BaseSheet>
  );
}

const styles = StyleSheet.create({
  scroll: {
    maxHeight: 540,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
    marginVertical: 16,
  },
});
