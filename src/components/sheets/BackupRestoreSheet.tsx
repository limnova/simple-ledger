import React, { useMemo, useState } from 'react';
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLedgerStore, type BackupImportMode } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import { colors, layout, radius } from '../../theme/tokens';
import { exportBackupJson, parseBackupJson } from '../../utils/exportData';
import { triggerHaptic } from '../../utils/haptics';
import { AppPressable } from '../ui/AppPressable';
import { CircleButton } from '../ui/CircleButton';
import { UiIcon } from '../icons/UiIcon';
import { BaseSheet } from './BaseSheet';

export function BackupRestoreSheet() {
  const open = useUiStore(s => s.backupSheetOpen);
  const closeBackupSheet = useUiStore(s => s.closeBackupSheet);
  const showConfirm = useUiStore(s => s.showConfirm);
  const showToast = useUiStore(s => s.showToast);

  const records = useLedgerStore(s => s.records);
  const budgets = useLedgerStore(s => s.budgets);
  const privacy = useLedgerStore(s => s.privacy);
  const customCategories = useLedgerStore(s => s.customCategories);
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

  const handleClose = () => {
    Keyboard.dismiss();
    closeBackupSheet();
  };

  const handleExport = async () => {
    if (exporting) {
      return;
    }
    setExporting(true);
    try {
      await exportBackupJson({ records, budgets, privacy, customCategories });
      triggerHaptic('notificationSuccess');
      showToast(`已导出完整备份（${records.length} 笔账单）`);
    } catch {
      showToast('导出备份失败，请稍后重试');
    } finally {
      setExporting(false);
    }
  };

  const handleRestore = () => {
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
      handleClose();
      showToast(
        mode === 'replace'
          ? `已覆盖恢复 ${result.totalRecords} 笔账单`
          : `已合并导入，新增 ${result.addedRecords} 笔账单`,
      );
    };

    if (mode === 'replace' && records.length > 0) {
      showConfirm({
        title: '确认覆盖当前数据？',
        text: `将清空本机现有 ${records.length} 笔账单，并恢复为备份中的 ${backupData.records.length} 笔账单与 ${customCount} 个自定义分类。`,
        confirmLabel: '确认覆盖',
        onConfirm: executeImport,
      });
      return;
    }

    executeImport();
  };

  return (
    <BaseSheet visible={open} onClose={handleClose} avoidKeyboard>
      <View style={styles.head}>
        <Text style={styles.title}>备份与恢复</Text>
        <CircleButton
          icon="x"
          variant="fill"
          accessibilityLabel="关闭"
          onPress={handleClose}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* 导出区块 */}
        <View style={styles.block}>
          <Text style={styles.blockTitle}>导出 JSON 完整备份</Text>
          <Text style={styles.blockDesc}>
            包含全部账单（{records.length} 笔）、总预算与分类预算、自定义分类。换机或重装前建议备份。
          </Text>
          <AppPressable
            onPress={handleExport}
            style={styles.exportBtn}
            pressedStyle={styles.exportBtnPressed}>
            <UiIcon name="download" size={16} color="#ffffff" />
            <Text style={styles.exportBtnText}>
              {exporting ? '正在导出...' : '导出 JSON 备份文件'}
            </Text>
          </AppPressable>
        </View>

        <View style={styles.divider} />

        {/* 恢复区块 */}
        <View style={styles.block}>
          <Text style={styles.blockTitle}>从备份恢复</Text>
          <Text style={styles.blockDesc}>
            打开之前导出的 `.json` 备份文件，复制全部内容并粘贴到下方即可校验恢复。
          </Text>

          <TextInput
            value={rawJson}
            onChangeText={setRawJson}
            placeholder='粘贴简账 JSON 备份内容，例如 {"format":"jizhang-backup",...}'
            placeholderTextColor={colors.ink3}
            multiline
            textAlignVertical="top"
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
          />

          {parsed ? (
            parsed.ok ? (
              <View style={styles.previewOk}>
                <Text style={styles.previewOkTitle}>校验通过，可恢复内容：</Text>
                <Text style={styles.previewOkText}>
                  账单 {parsed.data.records.length} 笔 · 自定义分类{' '}
                  {parsed.data.customCategories.expense.length +
                    parsed.data.customCategories.income.length}{' '}
                  个 · 总预算{' '}
                  {parsed.data.budgets.total > 0
                    ? `¥${(parsed.data.budgets.total / 100).toFixed(0)}`
                    : '未设置'}
                </Text>
              </View>
            ) : (
              <View style={styles.previewErr}>
                <UiIcon name="alert" size={15} color={colors.danger} />
                <Text style={styles.previewErrText}>{parsed.error}</Text>
              </View>
            )
          ) : null}

          <View style={styles.modeRow}>
            {(['merge', 'replace'] as const).map(item => {
              const active = mode === item;
              return (
                <AppPressable
                  key={item}
                  onPress={() => {
                    triggerHaptic('selection');
                    setMode(item);
                  }}
                  style={[styles.modeChip, active && styles.modeChipActive]}>
                  <Text
                    style={[
                      styles.modeChipText,
                      active && styles.modeChipTextActive,
                    ]}>
                    {item === 'merge' ? '合并导入（保留现有）' : '覆盖恢复（替换现有）'}
                  </Text>
                </AppPressable>
              );
            })}
          </View>

          <AppPressable
            onPress={handleRestore}
            style={[
              styles.restoreBtn,
              (!parsed || !parsed.ok) && styles.restoreBtnDisabled,
            ]}
            pressedStyle={styles.restoreBtnPressed}>
            <Text style={styles.restoreBtnText}>
              {mode === 'merge' ? '确认合并导入' : '确认覆盖恢复'}
            </Text>
          </AppPressable>
        </View>
      </ScrollView>
    </BaseSheet>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  scroll: {
    maxHeight: 540,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  block: {
    gap: 8,
  },
  blockTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  blockDesc: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.ink3,
  },
  exportBtn: {
    marginTop: 4,
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.coral,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  exportBtnPressed: {
    opacity: 0.9,
  },
  exportBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
    marginVertical: 16,
  },
  input: {
    minHeight: 108,
    maxHeight: 160,
    borderRadius: radius.ctrl,
    borderWidth: 1,
    borderColor: colors.line2,
    backgroundColor: colors.fillSoft,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12,
    color: colors.ink,
    lineHeight: 18,
  },
  previewOk: {
    borderRadius: radius.ctrl,
    backgroundColor: colors.fillSoft,
    borderWidth: 1,
    borderColor: colors.expense,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 2,
  },
  previewOkTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.expense,
  },
  previewOkText: {
    fontSize: 12,
    color: colors.ink2,
  },
  previewErr: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.ctrl,
    backgroundColor: colors.dangerBg,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  previewErrText: {
    flex: 1,
    fontSize: 12,
    color: colors.danger,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  modeChip: {
    flex: 1,
    height: 36,
    borderRadius: radius.ctrl,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  modeChipActive: {
    backgroundColor: colors.peachBg,
  },
  modeChipText: {
    fontSize: 12,
    color: colors.ink2,
  },
  modeChipTextActive: {
    color: colors.coral,
  },
  restoreBtn: {
    marginTop: 4,
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restoreBtnDisabled: {
    opacity: 0.4,
  },
  restoreBtnPressed: {
    opacity: 0.85,
  },
  restoreBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
});
