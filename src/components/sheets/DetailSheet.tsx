import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import { colors, layout, radius } from '../../theme/tokens';
import { fmtMoney } from '../../utils/format';
import { catOf, MASK_TEXT } from '../../utils/ledger';
import { CatIcon } from '../icons/CatIcon';
import { AppPressable } from '../ui/AppPressable';
import { GradientButton } from '../ui/GradientButton';
import { MoneyText } from '../ui/MoneyText';
import { NumText } from '../ui/NumText';
import { BaseSheet } from './BaseSheet';

function DetailSheetContent({
  recordId,
  onClose,
}: {
  recordId: string;
  onClose: () => void;
}) {
  const record = useLedgerStore(
    s => s.records.find(r => r.id === recordId) ?? null,
  );
  const customCategories = useLedgerStore(s => s.customCategories);
  const deleteRecord = useLedgerStore(s => s.deleteRecord);
  const restoreRecord = useLedgerStore(s => s.restoreRecord);

  const openRecordSheet = useUiStore(s => s.openRecordSheet);
  const setFlashRecordId = useUiStore(s => s.setFlashRecordId);
  const showToast = useUiStore(s => s.showToast);

  const handleDelete = useCallback(() => {
    if (!record) {
      return;
    }
    const removed = deleteRecord(record.id);
    onClose();
    if (!removed) {
      return;
    }
    const { privacy, customCategories: latestCats } = useLedgerStore.getState();
    const c = catOf(removed.record.type, removed.record.cat, latestCats);
    const amtLabel = privacy
      ? MASK_TEXT
      : `¥${fmtMoney(removed.record.amount)}`;
    showToast(`已删除「${c.name} ${amtLabel}」`, {
      onUndo: () => {
        restoreRecord(removed.record, removed.index);
        setFlashRecordId(removed.record.id);
        showToast('已恢复这笔账单');
      },
    });
  }, [deleteRecord, onClose, record, restoreRecord, setFlashRecordId, showToast]);

  const handleCopy = useCallback(() => {
    if (record) {
      openRecordSheet(record, true);
    }
  }, [openRecordSheet, record]);

  const handleEdit = useCallback(() => {
    if (record) {
      openRecordSheet(record, false);
    }
  }, [openRecordSheet, record]);

  if (!record) {
    return null;
  }

  const cat = catOf(record.type, record.cat, customCategories);
  const isIncome = record.type === 'income';
  const amountColor = isIncome ? colors.income : colors.expense;

  return (
    <ScrollView>
      <BaseSheet.Header
        title={cat.name}
        leading={
          <CatIcon name={cat.icon} color={cat.color} fill={cat.fill} size={44} />
        }
        onClose={onClose}
      />

      <View style={styles.amountWrap}>
        <MoneyText
          cents={record.amount}
          prefix={isIncome ? '+¥' : '-¥'}
          style={[
            styles.amount,
            isIncome ? styles.amountIncome : styles.amountExpense,
          ]}
          maskVariant="lg"
          maskColor={amountColor}
          maskMinHeight={38}
        />
      </View>

      <View style={styles.rows}>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>类型</Text>
          <Text style={styles.rowVal}>{isIncome ? '收入' : '支出'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>日期</Text>
          <NumText style={styles.rowVal}>{record.date}</NumText>
        </View>
        {record.recurringRuleId ? (
          <View style={styles.row}>
            <Text style={styles.rowLabel}>来源</Text>
            <Text style={styles.rowVal}>固定账单（修改仅影响当天）</Text>
          </View>
        ) : null}
        <View style={[styles.row, styles.rowLast]}>
          <Text style={styles.rowLabel}>备注</Text>
          <Text style={styles.rowVal}>{record.note || '—'}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <AppPressable
          accessibilityRole="button"
          onPress={handleDelete}
          style={styles.btnDangerGhost}
          pressedStyle={styles.btnDangerPressed}>
          <Text style={styles.btnDangerText}>删除</Text>
        </AppPressable>

        <AppPressable
          accessibilityRole="button"
          onPress={handleCopy}
          style={styles.btnGhost}
          pressedStyle={styles.btnGhostPressed}>
          <Text style={styles.btnGhostText}>再记一笔</Text>
        </AppPressable>

        <GradientButton
          label="编辑"
          onPress={handleEdit}
          style={styles.btnPrimaryWrap}
          textStyle={styles.btnPrimaryText}
        />
      </View>
    </ScrollView>
  );
}

export function DetailSheet() {
  const detailRecordId = useUiStore(s => s.detailRecordId);
  const closeDetailSheet = useUiStore(s => s.closeDetailSheet);

  return (
    <BaseSheet visible={detailRecordId !== null} onClose={closeDetailSheet}>
      {detailRecordId ? (
        <DetailSheetContent
          recordId={detailRecordId}
          onClose={closeDetailSheet}
        />
      ) : null}
    </BaseSheet>
  );
}

const styles = StyleSheet.create({
  amountWrap: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
  },
  amount: {
    fontSize: 32,
    lineHeight: 36,
  },
  amountIncome: {
    color: colors.income,
  },
  amountExpense: {
    color: colors.expense,
  },
  rows: {
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowLabel: {
    fontSize: 14,
    color: colors.ink3,
  },
  rowVal: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
    textAlign: 'right',
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
  },
  btnDangerGhost: {
    flex: 1,
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDangerPressed: {
    opacity: 0.85,
  },
  btnDangerText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.danger,
  },
  btnGhost: {
    flex: 1,
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGhostPressed: {
    backgroundColor: colors.line2,
  },
  btnGhostText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  btnPrimaryWrap: {
    flex: 1,
  },
  btnPrimaryText: {
    fontSize: 14,
  },
});
