import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Text, View } from 'react-native';
import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { useIsFocused, useScrollToTop } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SwipeableBillRow } from '../components/records/SwipeableBillRow';
import { EmptyState } from '../components/ui/EmptyState';
import { MoneyText } from '../components/ui/MoneyText';
import { PaperBg } from '../components/ui/PaperBg';
import { useDeleteRecordWithUndo } from '../hooks/useDeleteRecordWithUndo';
import { useLedgerStore } from '../store/useLedgerStore';
import {
  useUiStore,
  type SearchScope,
  type TypeFilter,
} from '../store/useUiStore';
import { colors, layout, shadows } from '../theme/tokens';
import type { LedgerRecord } from '../types/ledger';
import { triggerHaptic } from '../utils/haptics';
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
  const isFocused = useIsFocused();
  const [openSwipeId, setOpenSwipeId] = useState<string | null>(null);
  const listRef = useRef<FlashListRef<ListRowItem>>(null);
  useScrollToTop(listRef);

  const records = useLedgerStore(s => s.records);
  const privacy = useLedgerStore(s => s.privacy);
  const customCategories = useLedgerStore(s => s.customCategories);
  const togglePrivacy = useLedgerStore(s => s.togglePrivacy);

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

  // 切换月份 / 筛选条件后回到列表顶部，避免停留在旧位置
  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [catFilter, month.m, month.y, searchScope, sort, typeFilter]);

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

  // 高亮新增/编辑/恢复的账单时，把它滚动到可视区域
  useEffect(() => {
    if (!flashRecordId) {
      return;
    }
    const index = rows.findIndex(
      item => item.kind === 'record' && item.record.id === flashRecordId,
    );
    if (index >= 0) {
      listRef.current
        ?.scrollToIndex({ index, animated: true, viewPosition: 0.5 })
        .catch(() => {});
    }
  }, [flashRecordId, rows]);

  // 仅在流水页可见时启动高亮消失计时，避免在别的 Tab 记账时高亮被提前消耗
  useEffect(() => {
    if (!flashRecordId || !isFocused) {
      return;
    }
    const timer = setTimeout(() => setFlashRecordId(null), 1300);
    return () => clearTimeout(timer);
  }, [flashRecordId, isFocused, setFlashRecordId]);

  const shiftMonth = useCallback(
    (delta: number) => {
      const result = stepRecordsMonth(month, delta, { y: curMo.y, m: curMo.m });
      if (!result.ok) {
        triggerHaptic('notificationWarning');
        showToast(result.message);
        return;
      }
      triggerHaptic('selection');
      setOpenSwipeId(null);
      setRecordsMonth(result.month);
    },
    [curMo.m, curMo.y, month, setRecordsMonth, showToast],
  );

  const handleToggleSort = useCallback(() => {
    triggerHaptic('selection');
    setOpenSwipeId(null);
    toggleRecordsSort();
  }, [toggleRecordsSort]);

  const handleChangeTypeFilter = useCallback(
    (next: TypeFilter) => {
      triggerHaptic('selection');
      setOpenSwipeId(null);
      setRecordsTypeFilter(next);
    },
    [setRecordsTypeFilter],
  );

  const handleChangeSearchScope = useCallback(
    (scope: SearchScope) => {
      triggerHaptic('selection');
      setOpenSwipeId(null);
      setRecordsSearchScope(scope);
    },
    [setRecordsSearchScope],
  );

  const handleClearCatFilter = useCallback(() => {
    triggerHaptic('selection');
    setOpenSwipeId(null);
    setRecordsCatFilter(null);
  }, [setRecordsCatFilter]);

  const handleTogglePrivacy = useCallback(() => {
    triggerHaptic('selection');
    const next = !privacy;
    togglePrivacy();
    showToast(next ? '金额已隐藏' : '金额已显示');
  }, [privacy, showToast, togglePrivacy]);

  const handlePressRow = useCallback(
    (rec: LedgerRecord) => {
      Keyboard.dismiss();
      openDetailSheet(rec.id);
    },
    [openDetailSheet],
  );

  const handleEditRow = useCallback(
    (rec: LedgerRecord) => {
      Keyboard.dismiss();
      openRecordSheet(rec, false);
    },
    [openRecordSheet],
  );

  const handleDeleteRow = useDeleteRecordWithUndo();

  const renderItem = useCallback(
    ({ item }: { item: ListRowItem }) => {
      if (item.kind === 'header') {
        return (
          <View className="flex-row items-center justify-between px-s6 pb-[6px] pt-[2px]">
            <Text className="text-[12px] font-semibold text-ink-2">{item.title}</Text>
            {typeof item.countOnly === 'number' ? (
              <Text className="text-[12px] text-ink-3">{item.countOnly} 笔</Text>
            ) : (
              <View className="flex-row items-center">
                {item.dayOut > 0 ? (
                  <View className="flex-row items-center">
                    <Text className="text-[12px] text-ink-3">支 </Text>
                    <MoneyText
                      cents={item.dayOut}
                      className="text-[12px] text-ink-3 font-num-medium"
                      maskColor={colors.ink3}
                      maskDotSize={3.5}
                    />
                  </View>
                ) : null}
                {item.dayOut > 0 && item.dayIn > 0 ? (
                  <Text className="text-[12px] text-ink-3"> · </Text>
                ) : null}
                {item.dayIn > 0 ? (
                  <View className="flex-row items-center">
                    <Text className="text-[12px] text-ink-3">收 </Text>
                    <MoneyText
                      cents={item.dayIn}
                      className="text-[12px] text-ink-3 font-num-medium"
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
          onToggleSort={handleToggleSort}
          onChangeSearch={setRecordsSearch}
          onChangeSearchScope={handleChangeSearchScope}
          onChangeTypeFilter={handleChangeTypeFilter}
          onClearCatFilter={handleClearCatFilter}
        />
      </View>
    ),
    [
      activeCatMeta, handleChangeSearchScope, handleChangeTypeFilter,
      handleClearCatFilter, handleTogglePrivacy, handleToggleSort, insets.top,
      isCurMonth, matchedCount, matchedIn, matchedOut, month, monthIn, monthOut,
      privacy, search, searchScope, setRecordsSearch, shiftMonth, sort, todayOut,
      typeFilter,
    ],
  );

  const listEmpty = useMemo(
    () => (
      <View className="mx-s4 mt-s1 bg-card rounded-card" style={shadows.card}>
        <EmptyState
          variant="ledger"
          artSize={88}
          minHeight={192}
          title={hasActiveFilter ? '没有找到符合条件的账单' : '这个月还没有账单'}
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
    <PaperBg>
      <FlashList
        ref={listRef}
        data={rows}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemType={getItemType}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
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
