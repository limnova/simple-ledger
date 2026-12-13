import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { LedgerHeading } from '../components/ui/LedgerHeading';
import { catOf, MASK_TEXT, monthLabel } from '../utils/ledger';
import { StyleSheet, View } from 'react-native';
import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SwipeableBillRow } from '../components/records/SwipeableBillRow';
import { EmptyState } from '../components/ui/EmptyState';
import { RecordsGroupHeader } from './records/RecordsGroupHeader';
import { PaperBg } from '../components/ui/PaperBg';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, layout, radius, shadows } from '../theme/tokens';
import type { LedgerRecord } from '../types/ledger';
import { fmtMoney } from '../utils/format';
import { RecordsSummaryCard } from './records/RecordsSummaryCard';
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
  const deleteRecord = useLedgerStore(s => s.deleteRecord);
  const restoreRecord = useLedgerStore(s => s.restoreRecord);
  const range = useUiStore(state => state.recordsRange);
  const customCategories = useLedgerStore(s => s.customCategories);
  const drillToRecords = useUiStore(state => state.drillToRecords);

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
    range,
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
        return <RecordsGroupHeader item={item} />;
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
        <LedgerHeading
          title="账单流水"
          actionLabel={
            range || searchScope === 'all' || !isCurMonth
              ? '回到本月'
              : undefined
          }
          onAction={() => drillToRecords('all', null, curMo)}
        />
        <RecordsSummaryCard
          label={
            range?.label ??
            (searchScope === 'all' ? '全部时间' : monthLabel(month))
          }
          expense={matchedOut}
          income={matchedIn}
          count={matchedCount}
          canAdvance={!isCurMonth}
          onShiftMonth={
            !range && searchScope === 'month' ? shiftMonth : undefined
          }
        />
        <RecordsFilterBar
          isCurMonth={isCurMonth}
          inRange={!!range}
          sort={sort}
          search={search}
          searchScope={searchScope}
          typeFilter={typeFilter}
          activeCatName={activeCatMeta ? activeCatMeta.name : null}
          onToggleSort={toggleRecordsSort}
          onChangeSearch={setRecordsSearch}
          onChangeSearchScope={setRecordsSearchScope}
          onChangeTypeFilter={setRecordsTypeFilter}
          onClearCatFilter={() => setRecordsCatFilter(null)}
        />
      </View>
    ),
    [
      activeCatMeta,
      curMo,
      drillToRecords,
      range,
      insets.top,
      isCurMonth,
      matchedCount,
      matchedIn,
      matchedOut,
      month,
      search,
      searchScope,
      setRecordsCatFilter,
      setRecordsSearch,
      setRecordsSearchScope,
      setRecordsTypeFilter,
      shiftMonth,
      sort,
      toggleRecordsSort,
      typeFilter,
    ],
  );

  const listEmpty = useMemo(
    () => (
      <View style={styles.emptyCard}>
        <EmptyState
          variant="ledger"
          artSize={88}
          minHeight={192}
          title={
            hasActiveFilter ? '没有找到符合条件的账单' : '这个月还没有账单记录'
          }
          subtitle={
            hasActiveFilter
              ? '试试切换筛选条件或搜索其他关键词'
              : isCurMonth
              ? '添加一笔收入或支出，按天查看明细'
              : '可切换月份查看其他账单'
          }
          actionLabel={
            hasActiveFilter ? '清除筛选' : isCurMonth ? '记一笔' : '回到本月'
          }
          actionStyle="soft"
          onAction={() =>
            hasActiveFilter
              ? drillToRecords('all', null, month)
              : isCurMonth
              ? openRecordSheet()
              : drillToRecords('all', null, curMo)
          }
        />
      </View>
    ),
    [
      hasActiveFilter,
      openRecordSheet,
      drillToRecords,
      month,
      isCurMonth,
      curMo,
    ],
  );

  return (
    <PaperBg style={styles.screen}>
      <FlashList
        ref={listRef}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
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
  emptyCard: {
    marginHorizontal: 16,
    marginTop: 4,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    ...shadows.card,
  },
});
