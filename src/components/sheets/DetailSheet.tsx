import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NumText } from '../ui/NumText';
import LinearGradient from 'react-native-linear-gradient';
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import { colors, layout, radius } from '../../theme/tokens';
import { fmtMoney } from '../../utils/format';
import { catOf, MASK_TEXT } from '../../utils/ledger';
import { CatIcon } from '../icons/CatIcon';
import { AppPressable } from '../ui/AppPressable';
import { CircleButton } from '../ui/CircleButton';
import { MoneyText } from '../ui/MoneyText';
import { BaseSheet } from './BaseSheet';

export function DetailSheet() {
  const records = useLedgerStore(s => s.records);
  const privacy = useLedgerStore(s => s.privacy);
  const customCategories = useLedgerStore(s => s.customCategories);
  const deleteRecord = useLedgerStore(s => s.deleteRecord);
  const restoreRecord = useLedgerStore(s => s.restoreRecord);

  const detailRecordId = useUiStore(s => s.detailRecordId);
  const closeDetailSheet = useUiStore(s => s.closeDetailSheet);
  const openRecordSheet = useUiStore(s => s.openRecordSheet);
  const setFlashRecordId = useUiStore(s => s.setFlashRecordId);
  const showToast = useUiStore(s => s.showToast);

  const record = detailRecordId
    ? records.find(r => r.id === detailRecordId) ?? null
    : null;

  const cat = record ? catOf(record.type, record.cat, customCategories) : null;
  const isIncome = record?.type === 'income';
  const amountColor = isIncome ? colors.income : colors.expense;

  const handleDelete = () => {
    if (!record) {
      return;
    }
    const removed = deleteRecord(record.id);
    closeDetailSheet();
    if (!removed) {
      return;
    }
    const c = catOf(removed.record.type, removed.record.cat, customCategories);
    const amtLabel = privacy ? MASK_TEXT : `¥${fmtMoney(removed.record.amount)}`;
    showToast(`已删除「${c.name} ${amtLabel}」`, {
      onUndo: () => {
        restoreRecord(removed.record, removed.index);
        setFlashRecordId(removed.record.id);
        showToast('已恢复这笔账单');
      },
    });
  };

  return (
    <BaseSheet visible={!!record} onClose={closeDetailSheet}>
      {record && cat ? (
        <ScrollView>
          <View style={styles.head}>
            <CatIcon name={cat.icon} color={cat.color} fill={cat.fill} size={44} />
            <Text style={styles.catName}>{cat.name}</Text>
            <CircleButton
              icon="x"
              variant="fill"
              accessibilityLabel="关闭"
              onPress={closeDetailSheet}
              style={styles.closeBtn}
            />
          </View>

          <View style={styles.amountWrap}>
            <MoneyText
              cents={record.amount}
              prefix={isIncome ? '+¥' : '-¥'}
              style={[styles.amount, { color: amountColor }]}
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
            <View style={[styles.row, styles.rowLast]}>
              <Text style={styles.rowLabel}>备注</Text>
              <Text style={styles.rowVal}>{record.note || '—'}</Text>
            </View>
          </View>

          <View style={styles.actions}>
            <AppPressable
              onPress={handleDelete}
              style={styles.btnDangerGhost}
              pressedStyle={{ opacity: 0.85 }}>
              <Text style={styles.btnDangerText}>删除</Text>
            </AppPressable>

            <AppPressable
              onPress={() => openRecordSheet(record, true)}
              style={styles.btnGhost}
              pressedStyle={{ backgroundColor: colors.line2 }}>
              <Text style={styles.btnGhostText}>再记一笔</Text>
            </AppPressable>

            <AppPressable
              onPress={() => openRecordSheet(record, false)}
              style={styles.btnPrimaryWrap}
              pressedStyle={{ opacity: 0.9 }}>
              <LinearGradient
                colors={[colors.peach1, colors.peach2]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.btnPrimary}>
                <Text style={styles.btnPrimaryText}>编辑</Text>
              </LinearGradient>
            </AppPressable>
          </View>
        </ScrollView>
      ) : null}
    </BaseSheet>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  catName: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  closeBtn: {
    marginLeft: 'auto',
  },
  amountWrap: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
  },
  amount: {
    fontSize: 32,
    lineHeight: 36,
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
  btnGhostText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  btnPrimaryWrap: {
    flex: 1,
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    overflow: 'hidden',
    shadowColor: '#f08150',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 4,
  },
  btnPrimary: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
});
