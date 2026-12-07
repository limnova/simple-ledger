import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SwipeableBillRow } from '../components/records/SwipeableBillRow';
import { EmptyState } from '../components/ui/EmptyState';
import { MoneyText } from '../components/ui/MoneyText';
import { PaperBg } from '../components/ui/PaperBg';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, layout, radius, shadows } from '../theme/tokens';
import type { LedgerRecord } from '../types/ledger';
import { fmtMoney } from '../utils/format';
import { catOf, MASK_TEXT } from '../utils/ledger';
import { DailyReceiptCard } from './records/DailyReceiptCard';
import { RecordsFilterBar } from './records/RecordsFilterBar';
import {
  stepRecordsMonth,
  useRecordsList,
  type ListRowItem,
} from './records/useRecordsList';

const keyExtractor = (item: ListRowItem) => item.key;
const getItemType = (item: ListRowItem) => item.kind;

export function RecordsScreen() {
  const insets = useSafeAreaInsets();
  const [openSwipeId, setOpenSwipeId] = useState<string | null>(null);
  const listRef = useRef<FlashListRef<ListRowItem>>(null);

  const records = useLedgerStore(s => s.records);
  const privacy = useLedgerStore(s => s.privacy);
  const customCategories = useLedgerStore(s => s.customCategories);
  const togglePrivacy = useLedgerStore(s => s.togglePrivacy);
  const deleteRecord = useLedgerStore(s => s.deleteRecord);
  const restoreRecord = useLedgerStore(s => s.restoreRecord);

  const month = useUiStore(s => s.recordsMonth);
  const typeFilter = useUiStore(s => s.recordsTypeFilter);
  const catFilter = useUiStore(s => s.recordsCatFilter);
  const search = useUiStore(s => s.recordsSearch);
  const searchScope = useUiStore(s => s.recordsSearchScope);
  const sort = useUiStore(s => s.recordsSort);
  const scrollNonce = useUiStore(s => s.recordsScrollNonce);
  const flashRecordId = useUiStore(s => s.flashRecordId);

  const setRecordsMonth = useUiStore(s => s.setRecordsMonth);
  const setRecordsTypeFilter = useUiStore(s => s.setRecordsTypeFilter);
  const setRecordsCatFilter = useUiStore(s => s.setRecordsCatFilter);
  const setRecordsSearch = useUiStore(s => s.setRecordsSearch);
  const setRecordsSearchScope = useUiStore(s => s.setRecordsSearchScope);
  const toggleRecordsSort = useUiStore(s => s.toggleRecordsSort);
  const setFlashRecordId = useUiStore(s => s.setFlashRecordId);
  const openRecordSheet = useUiStore(s => s.openRecordSheet);
  const openDetailSheet = useUiStore(s => s.openDetailSheet);
  const showToast = useUiStore(s => s.showToast);

  useEffect(() => {
    if (scrollNonce > 0) {
      listRef.current?.scrollToOffset({ offset: 0, animated: false });
    }
  }, [scrollNonce]);

  useEffect(() => {
    if (!flashRecordId) {
      return;
    }
    const timer = setTimeout(() => setFlashRecordId(null), 1300);
    return () => clearTimeout(timer);
  }, [flashRecordId, setFlashRecordId]);

  const listState = useRecordsList({
    records,
    month,
    typeFilter,
    catFilter,
    search,
    searchScope,
    sort,
    customCategories,
  });
  const {
    curMo,
    isCurMonth,
    todayOut,
    monthOut,
    monthIn,
    matchedCount,
    matchedOut,
    matchedIn,
    rows,
    activeCatMeta,
    hasActiveFilter,
  } = listState;

  const shiftMonth = useCallback(
    (delta: number) => {
      const result = stepRecordsMonth(month, delta, { y: curMo.y, m: curMo.m });
      if (!result.ok) {
        showToast(result.message);
        return;
      }
      setOpenSwipeId(null);
      setRecordsMonth(result.month);
    },
    [curMo.m, curMo.y, month, setRecordsMonth, showToast],
  );

  const handleTogglePrivacy = useCallback(() => {
    const next = !privacy;
    togglePrivacy();
    showToast(next ? '金额已隐藏' : '金额已显示');
  }, [privacy, showToast, togglePrivacy]);

  const handlePressRow = useCallback(
    (rec: LedgerRecord) => openDetailSheet(rec.id),
    [openDetailSheet],
  );

  const handleEditRow = useCallback(
    (rec: LedgerRecord) => openRecordSheet(rec, false),
    [openRecordSheet],
  );

  const handleDeleteRow = useCallback(
    (rec: LedgerRecord) => {
      const removed = deleteRecord(rec.id);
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
    },
    [customCategories, deleteRecord, privacy, restoreRecord, setFlashRecordId, showToast],
  );

  const renderItem = useCallback(
    ({ item }: { item: ListRowItem }) => {
      if (item.kind === 'header') {
        return (
          <View style={styles.dayHead}>
            <Text style={styles.dayHeadTitle}>{item.title}</Text>
            {typeof item.countOnly === 'number' ? (
              <Text style={styles.daySumText}>{item.countOnly} 笔</Text>
            ) : (
              <View style={styles.daySumRow}>
                {item.dayOut > 0 ? (
                  <View style={styles.daySumPart}>
                    <Text style={styles.daySumText}>支 </Text>
                    <MoneyText
                      cents={item.dayOut}
                      style={styles.daySumNum}
                      maskColor={colors.ink3}
                      maskDotSize={3.5}
                    />
                  </View>
                ) : null}
                {item.dayOut > 0 && item.dayIn > 0 ? (
                  <Text style={styles.daySumText}> · </Text>
                ) : null}
                {item.dayIn > 0 ? (
                  <View style={styles.daySumPart}>
                    <Text style={styles.daySumText}>收 </Text>
                    <MoneyText
                      cents={item.dayIn}
                      style={styles.daySumNum}
                      maskColor={colors.ink3}
                      maskDotSize={3.5}
                    />
                  </View>
                ) : null}
              </View>
            )}
          </View>
        );
      }

      return (
        <SwipeableBillRow
          record={item.record}
          isFirst={item.isFirst}
          isLast={item.isLast}
          isOpen={openSwipeId === item.record.id}
          isFlashing={flashRecordId === item.record.id}
          onOpenChange={setOpenSwipeId}
          onPress={handlePressRow}
          onEdit={handleEditRow}
          onDelete={handleDeleteRow}
        />
      );
    },
    [flashRecordId, handleDeleteRow, handleEditRow, handlePressRow, openSwipeId],
  );

  const listHeader = useMemo(
    () => (
      <View style={{ paddingTop: insets.top + 12 }}>
        <DailyReceiptCard
          todayOut={todayOut}
          monthOut={monthOut}
          monthIn={monthIn}
          monthNumber={month.m}
          isCurMonth={isCurMonth}
          privacy={privacy}
          onTogglePrivacy={handleTogglePrivacy}
        />
        <RecordsFilterBar
          month={month}
          sort={sort}
          search={search}
          searchScope={searchScope}
          typeFilter={typeFilter}
          activeCatName={activeCatMeta ? activeCatMeta.name : null}
          matchedCount={matchedCount}
          matchedOut={matchedOut}
          matchedIn={matchedIn}
          onShiftMonth={shiftMonth}
          onToggleSort={toggleRecordsSort}
          onChangeSearch={setRecordsSearch}
          onChangeSearchScope={setRecordsSearchScope}
          onChangeTypeFilter={setRecordsTypeFilter}
          onClearCatFilter={() => setRecordsCatFilter(null)}
        />
      </View>
    ),
    [
      activeCatMeta, handleTogglePrivacy, insets.top, isCurMonth, matchedCount,
      matchedIn, matchedOut, month, monthIn, monthOut, privacy, search, searchScope,
      setRecordsCatFilter, setRecordsSearch, setRecordsSearchScope,
      setRecordsTypeFilter, shiftMonth, sort, todayOut, toggleRecordsSort, typeFilter,
    ],
  );

  const listEmpty = useMemo(
    () => (
      <View style={styles.emptyCard}>
        <EmptyState
          variant="ledger"
          artSize={88}
          minHeight={192}
          title={hasActiveFilter ? '没有找到符合条件的账单' : '这个月还没有账单记录'}
          subtitle={
            hasActiveFilter
              ? '试试切换筛选条件或搜索其他关键词'
              : '记下第一笔收支，让每一笔都心中有数'
          }
          actionLabel="记一笔"
          actionStyle="soft"
          onAction={() => openRecordSheet()}
        />
      </View>
    ),
    [hasActiveFilter, openRecordSheet],
  );

  return (
    <PaperBg style={styles.screen}>
      <FlashList
        ref={listRef}
        data={rows}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemType={getItemType}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        showsVerticalScrollIndicator={false}
        onScrollBeginDrag={() => {
          if (openSwipeId) {
            setOpenSwipeId(null);
          }
        }}
        contentContainerStyle={{
          paddingBottom: layout.tabbarHeight + insets.bottom + 32,
        }}
      />
    </PaperBg>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  dayHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 6,
    paddingTop: 2,
  },
  dayHeadTitle: { fontSize: 12, fontWeight: '600', color: colors.ink2 },
  daySumRow: { flexDirection: 'row', alignItems: 'center' },
  daySumPart: { flexDirection: 'row', alignItems: 'center' },
  daySumText: { fontSize: 12, color: colors.ink3 },
  daySumNum: {
    fontSize: 12,
    color: colors.ink3,
    fontFamily: 'BarlowSemiCondensed-Medium',
  },
  emptyCard: {
    marginHorizontal: 16,
    marginTop: 4,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    ...shadows.card,
  },
});
