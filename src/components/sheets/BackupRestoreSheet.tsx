import React, { useMemo, useState } from 'react';
import { Keyboard, ScrollView, Text, TextInput, View } from 'react-native';
import { useLedgerStore, type BackupImportMode } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import { colors } from '../../theme/tokens';
import { cn } from '../../utils/cn';
import { exportBackupJson, parseBackupJson } from '../../utils/exportData';
import { triggerHaptic } from '../../utils/haptics';
import { UiIcon } from '../icons/UiIcon';
import { AppPressable } from '../ui/AppPressable';
import { CircleButton } from '../ui/CircleButton';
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
      <View className="flex-row items-center justify-between px-s4 pt-s1 pb-s2">
        <Text className="text-[16px] font-semibold text-ink">备份与恢复</Text>
        <CircleButton
          icon="x"
          variant="fill"
          accessibilityLabel="关闭"
          onPress={handleClose}
        />
      </View>

      <ScrollView
        className="max-h-[540px]"
        contentContainerClassName="px-s4 pb-s5"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* 导出区块 */}
        <View className="gap-s2">
          <Text className="text-[14px] font-semibold text-ink">导出 JSON 完整备份</Text>
          <Text className="text-[12px] leading-[18px] text-ink-3">
            包含全部账单（{records.length} 笔）、总预算与分类预算、自定义分类。换机或重装前建议备份。
          </Text>
          <AppPressable
            onPress={handleExport}
            className="mt-s1 h-btn rounded-ctrl bg-coral flex-row items-center justify-center gap-s2"
            pressedClassName="opacity-90">
            <UiIcon name="download" size={16} color="#ffffff" />
            <Text className="text-[14px] font-semibold text-white">
              {exporting ? '正在导出...' : '导出 JSON 备份文件'}
            </Text>
          </AppPressable>
        </View>

        <View className="h-px bg-line my-s4" />

        {/* 恢复区块 */}
        <View className="gap-s2">
          <Text className="text-[14px] font-semibold text-ink">从备份恢复</Text>
          <Text className="text-[12px] leading-[18px] text-ink-3">
            打开之前导出的 `.json` 备份文件，复制全部内容并粘贴到下方即可校验恢复。
          </Text>

          <TextInput
            value={rawJson}
            onChangeText={setRawJson}
            placeholder='粘贴简账 JSON 备份内容，例如 {"format":"jizhang-backup",...}'
            placeholderTextColor={colors.ink3}
            multiline
            textAlignVertical="top"
            className="min-h-[108px] max-h-[160px] rounded-ctrl border border-line-2 bg-fill-soft px-s3 py-[10px] text-[12px] text-ink leading-[18px]"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {parsed ? (
            parsed.ok ? (
              <View className="rounded-ctrl bg-fill-soft border border-expense px-s3 py-s2 gap-[2px]">
                <Text className="text-[12px] font-semibold text-expense">
                  校验通过，可恢复内容：
                </Text>
                <Text className="text-[12px] text-ink-2">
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
              <View className="flex-row items-center gap-[6px] rounded-ctrl bg-danger-bg px-s3 py-s2">
                <UiIcon name="alert" size={15} color={colors.danger} />
                <Text className="flex-1 text-[12px] text-danger">{parsed.error}</Text>
              </View>
            )
          ) : null}

          <View className="flex-row gap-s2 mt-s1">
            {(['merge', 'replace'] as const).map(item => {
              const active = mode === item;
              return (
                <AppPressable
                  key={item}
                  onPress={() => {
                    triggerHaptic('selection');
                    setMode(item);
                  }}
                  className={cn(
                    'flex-1 h-9 rounded-ctrl bg-fill items-center justify-center px-s2',
                    active && 'bg-peach-bg',
                  )}>
                  <Text
                    className={cn(
                      'text-[12px] text-ink-2',
                      active && 'text-coral',
                    )}>
                    {item === 'merge' ? '合并导入（保留现有）' : '覆盖恢复（替换现有）'}
                  </Text>
                </AppPressable>
              );
            })}
          </View>

          <AppPressable
            onPress={handleRestore}
            className={cn(
              'mt-s1 h-btn rounded-ctrl bg-ink items-center justify-center',
              (!parsed || !parsed.ok) && 'opacity-40',
            )}
            pressedClassName="opacity-85">
            <Text className="text-[14px] font-semibold text-white">
              {mode === 'merge' ? '确认合并导入' : '确认覆盖恢复'}
            </Text>
          </AppPressable>
        </View>
      </ScrollView>
    </BaseSheet>
  );
}
