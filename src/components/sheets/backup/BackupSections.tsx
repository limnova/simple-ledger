import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { BackupImportMode } from '../../../store/useLedgerStore';
import { colors, layout, radius } from '../../../theme/tokens';
import type { ParseBackupResult } from '../../../utils/exportData';
import { fmtShort } from '../../../utils/format';
import { triggerHaptic } from '../../../utils/haptics';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';
import { NumText } from '../../ui/NumText';

const IMPORT_MODES: readonly BackupImportMode[] = ['merge', 'replace'];

interface ExportSectionProps {
  recordCount: number;
  exporting: boolean;
  onExport: () => void;
}

export const BackupExportSection = React.memo(function BackupExportSectionInner({
  recordCount,
  exporting,
  onExport,
}: ExportSectionProps) {
  return (
    <View style={styles.block}>
      <Text style={styles.blockTitle}>导出 JSON 完整备份</Text>
      <Text style={styles.blockDesc}>
        包含全部账单（<NumText style={styles.descNum}>{recordCount}</NumText>{' '}
        笔）、总预算与分类预算、自定义分类。换机或重装前建议备份。
      </Text>
      <AppPressable
        accessibilityRole="button"
        onPress={onExport}
        style={styles.exportBtn}
        pressedStyle={styles.exportBtnPressed}>
        <UiIcon name="download" size={16} color={colors.card} />
        <Text style={styles.exportBtnText}>
          {exporting ? '正在导出...' : '导出 JSON 备份文件'}
        </Text>
      </AppPressable>
    </View>
  );
});

interface RestoreSectionProps {
  rawJson: string;
  parsed: ParseBackupResult | null;
  mode: BackupImportMode;
  onChangeJson: (text: string) => void;
  onChangeMode: (mode: BackupImportMode) => void;
  onRestore: () => void;
}

export const BackupRestoreSection = React.memo(
  function BackupRestoreSectionInner({
    rawJson,
    parsed,
    mode,
    onChangeJson,
    onChangeMode,
    onRestore,
  }: RestoreSectionProps) {
    const canRestore = Boolean(parsed?.ok);

    return (
      <View style={styles.block}>
        <Text style={styles.blockTitle}>从备份恢复</Text>
        <Text style={styles.blockDesc}>
          打开之前导出的 `.json` 备份文件，复制全部内容并粘贴到下方即可校验恢复。
        </Text>

        <TextInput
          value={rawJson}
          onChangeText={onChangeJson}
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
                账单{' '}
                <NumText style={styles.previewNum}>
                  {parsed.data.records.length}
                </NumText>{' '}
                笔 · 自定义分类{' '}
                <NumText style={styles.previewNum}>
                  {parsed.data.customCategories.expense.length +
                    parsed.data.customCategories.income.length}
                </NumText>{' '}
                个 · 总预算{' '}
                {parsed.data.budgets.total > 0 ? (
                  <NumText style={styles.previewNum}>
                    ¥{fmtShort(parsed.data.budgets.total)}
                  </NumText>
                ) : (
                  '未设置'
                )}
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
          {IMPORT_MODES.map(item => {
            const active = mode === item;
            return (
              <AppPressable
                key={item}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                onPress={() => {
                  triggerHaptic('selection');
                  onChangeMode(item);
                }}
                style={[styles.modeChip, active ? styles.modeChipActive : null]}
                pressedStyle={styles.modeChipPressed}>
                <Text
                  style={[
                    styles.modeChipText,
                    active ? styles.modeChipTextActive : null,
                  ]}>
                  {item === 'merge' ? '合并导入（保留现有）' : '覆盖恢复（替换现有）'}
                </Text>
              </AppPressable>
            );
          })}
        </View>

        <AppPressable
          accessibilityRole="button"
          onPress={onRestore}
          style={[
            styles.restoreBtn,
            !canRestore ? styles.restoreBtnDisabled : null,
          ]}
          pressedStyle={styles.restoreBtnPressed}>
          <Text style={styles.restoreBtnText}>
            {mode === 'merge' ? '确认合并导入' : '确认覆盖恢复'}
          </Text>
        </AppPressable>
      </View>
    );
  },
);

const styles = StyleSheet.create({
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
  descNum: {
    fontSize: 12,
    color: colors.ink2,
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
    color: colors.card,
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
  previewNum: {
    fontSize: 12,
    color: colors.ink,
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
  modeChipPressed: {
    opacity: 0.85,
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
    color: colors.card,
  },
});
