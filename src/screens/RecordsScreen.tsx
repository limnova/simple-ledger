import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SwipeableBillRow } from '../components/records/SwipeableBillRow';
import { LedgerHeading } from '../components/ui/LedgerHeading';
import { PaperBg } from '../components/ui/PaperBg';
import { useTodayKey } from '../hooks/useTodayKey';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore } from '../store/useUiStore';
import { colors, layout } from '../theme/tokens';
import type { DayOverride, LedgerRecord } from '../types/ledger';
import { fmtMoney } from '../utils/format';
import { catOf, formatShortMonthDay, MASK_TEXT, monthLabel } from '../utils/ledger';
import { RecordsCalendarCard } from './records/RecordsCalendarCard';
import { RecordsEmptyCard } from './records/RecordsEmptyCard';
import { RecordsFilterBar } from './records/RecordsFilterBar';
import { RecordsGroupHeader } from './records/RecordsGroupHeader';
import { RecordsSummaryCard } from './records/RecordsSummaryCard';
import {
  stepRecordsMonth,
  useRecordsList,
  type ListRowItem,
} from './records/useRecordsList';

const keyExtractor = (item: ListRowItem) => item.key;
const getItemType = (item: ListRowItem) => item.kind;

/** 隔离 flashRecordId 订阅，避免新建/恢复账单高亮自动清除时触发整个 RecordsScreen 重渲染 */
function FlashClearTimer() {
  const flashRecordId = useUiStore(s => s.flashRecordId);
  const setFlashRecordId = useUiStore(s => s.setFlashRecordId);

  useEffect(() => {
    if (!flashRecordId) {
      return;
    }
    const timer = setTimeout(() => setFlashRecordId(null), 1300);
    return () => clearTimeout(timer);
  }, [flashRecordId, setFlashRecordId]);

  return null;
}

export function RecordsScreen() {
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlashListRef<ListRowItem>>(null);
  const { today } = useTodayKey();

  const records = useLedgerStore(s => s.records);
  const customCategories = useLedgerStore(s => s.customCategories);
  const dayOverrides = useLedgerStore(s => s.dayOverrides);
  const privacy = useLedgerStore(s => s.privacy);
  const deleteRecord = useLedgerStore(s => s.deleteRecord);
  const restoreRecord = useLedgerStore(s => s.restoreRecord);
  const setDayOverride = useLedgerStore(s => s.setDayOverride);

  const range = useUiStore(s => s.recordsRange);
  const month = useUiStore(s => s.recordsMonth);
  const typeFilter = useUiStore(s => s.recordsTypeFilter);
  const catFilter = useUiStore(s => s.recordsCatFilter);
  const search = useUiStore(s => s.recordsSearch);
  const searchScope = useUiStore(s => s.recordsSearchScope);
  const sort = useUiStore(s => s.recordsSort);
  const calendarOpen = useUiStore(s => s.recordsCalendarOpen);
  const scrollNonce = useUiStore(s => s.recordsScrollNonce);

  const drillToRecords = useUiStore(s => s.drillToRecords);
  const setRecordsMonth = useUiStore(s => s.setRecordsMonth);
  const setRecordsRange = useUiStore(s => s.setRecordsRange);
  const setRecordsTypeFilter = useUiStore(s => s.setRecordsTypeFilter);
  const setRecordsCatFilter = useUiStore(s => s.setRecordsCatFilter);
  const setRecordsSearch = useUiStore(s => s.setRecordsSearch);
  const setRecordsSearchScope = useUiStore(s => s.setRecordsSearchScope);
  const toggleRecordsSort = useUiStore(s => s.toggleRecordsSort);
  const toggleRecordsCalendar = useUiStore(s => s.toggleRecordsCalendar);
  const setOpenSwipeId = useUiStore(s => s.setOpenSwipeId);
  const setFlashRecordId = useUiStore(s => s.setFlashRecordId);
  const openRecordSheet = useUiStore(s => s.openRecordSheet);
  const openDetailSheet = useUiStore(s => s.openDetailSheet);
  const showToast = useUiStore(s => s.showToast);

  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    if (scrollNonce > 0) {
      listRef.current?.scrollToOffset({ offset: 0, animated: false });
    }
  }, [scrollNonce]);

  const {
    curMo,
    isCurMonth,
    matchedCount,
    matchedOut,
    matchedIn,
    rows,
    activeCatMeta,
    hasActiveFilter,
  } = useRecordsList({
    records,
    range,
    month,
    typeFilter,
    catFilter,
    search: deferredSearch,
    searchScope,
    sort,
    customCategories,
  });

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
    [curMo.m, curMo.y, month, setOpenSwipeId, setRecordsMonth, showToast],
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
      const { privacy: latestPrivacy, customCategories: latestCats } =
        useLedgerStore.getState();
      const c = catOf(removed.record.type, removed.record.cat, latestCats);
      const amtLabel = latestPrivacy
        ? MASK_TEXT
        : `¥${fmtMoney(removed.record.amount)}`;
      showToast(`已删除「${c.name} ${amtLabel}」`, {
        onUndo: () => {
          restoreRecord(removed.record, removed.index);
          setFlashRecordId(removed.record.id);
          showToast('已恢复这笔账单');
        },
      });
    },
    [deleteRecord, restoreRecord, setFlashRecordId, showToast],
  );

  const handleBackToCurrentMonth = useCallback(
    () => drillToRecords('all', null, curMo),
    [curMo, drillToRecords],
  );

  const handleClearCatFilter = useCallback(
    () => setRecordsCatFilter(null),
    [setRecordsCatFilter],
  );

  const selectedCalendarDate =
    range && range.start === range.end ? range.start : null;

  const handleSelectCalendarDate = useCallback(
    (date: string) => {
      if (selectedCalendarDate === date) {
        setRecordsRange(null);
        return;
      }
      setRecordsRange({
        start: date,
        end: date,
        label: `${date.slice(0, 4)}年${formatShortMonthDay(date)}`,
      });
    },
    [selectedCalendarDate, setRecordsRange],
  );

  const handleSetDayOverride = useCallback(
    (date: string, override: DayOverride | null) => {
      setDayOverride(date, override);
      const label =
        override === 'rest'
          ? '已标为休息日'
          : override === 'workday'
            ? '已标为工作日'
            : '已恢复默认日历状态';
      showToast(`${formatShortMonthDay(date)} ${label}`);
    },
    [setDayOverride, showToast],
  );

  const handleScrollBeginDrag = useCallback(() => {
    if (useUiStore.getState().openSwipeId !== null) {
      setOpenSwipeId(null);
    }
  }, [setOpenSwipeId]);

  const renderItem = useCallback(
    ({ item }: { item: ListRowItem }) => {
      if (item.kind === 'header') {
        return <RecordsGroupHeader item={item} />;
      }

      return (
        <SwipeableBillRow
          record={item.record}
          category={item.category}
          isFirst={item.isFirst}
          isLast={item.isLast}
          onPress={handlePressRow}
          onEdit={handleEditRow}
          onDelete={handleDeleteRow}
        />
      );
    },
    [handleDeleteRow, handleEditRow, handlePressRow],
  );

  const scopeLabel =
    searchScope === 'all'
      ? '全部时间'
      : range
        ? '所选日期'
        : isCurMonth
          ? '仅本月'
          : '选中月份';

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
          onAction={handleBackToCurrentMonth}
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
          calendarOpen={calendarOpen}
          onToggleCalendar={
            searchScope === 'month' ? toggleRecordsCalendar : undefined
          }
        />
        {calendarOpen && searchScope === 'month' ? (
          <RecordsCalendarCard
            month={month}
            today={today}
            records={records}
            dayOverrides={dayOverrides}
            privacy={privacy}
            selectedDate={selectedCalendarDate}
            onSelectDate={handleSelectCalendarDate}
            onSetDayOverride={handleSetDayOverride}
          />
        ) : null}
        <RecordsFilterBar
          scopeLabel={scopeLabel}
          sort={sort}
          search={search}
          searchScope={searchScope}
          typeFilter={typeFilter}
          activeCatName={activeCatMeta ? activeCatMeta.name : null}
          onToggleSort={toggleRecordsSort}
          onChangeSearch={setRecordsSearch}
          onChangeSearchScope={setRecordsSearchScope}
          onChangeTypeFilter={setRecordsTypeFilter}
          onClearCatFilter={handleClearCatFilter}
        />
      </View>
    ),
    [
      activeCatMeta,
      calendarOpen,
      dayOverrides,
      handleBackToCurrentMonth,
      handleClearCatFilter,
      handleSelectCalendarDate,
      handleSetDayOverride,
      insets.top,
      isCurMonth,
      matchedCount,
      matchedIn,
      matchedOut,
      month,
      privacy,
      range,
      records,
      scopeLabel,
      search,
      searchScope,
      selectedCalendarDate,
      setRecordsSearch,
      setRecordsSearchScope,
      setRecordsTypeFilter,
      shiftMonth,
      sort,
      today,
      toggleRecordsCalendar,
      toggleRecordsSort,
      typeFilter,
    ],
  );

  const handleEmptyAction = useCallback(() => {
    if (hasActiveFilter) {
      drillToRecords('all', null, month);
    } else if (isCurMonth) {
      openRecordSheet();
    } else {
      drillToRecords('all', null, curMo);
    }
  }, [curMo, drillToRecords, hasActiveFilter, isCurMonth, month, openRecordSheet]);

  const listEmpty = useMemo(
    () => (
      <RecordsEmptyCard
        hasActiveFilter={hasActiveFilter}
        isCurMonth={isCurMonth}
        onAction={handleEmptyAction}
      />
    ),
    [handleEmptyAction, hasActiveFilter, isCurMonth],
  );

  const contentContainerStyle = useMemo(
    () => ({ paddingBottom: layout.tabbarHeight + insets.bottom + 32 }),
    [insets.bottom],
  );

  return (
    <PaperBg style={styles.screen}>
      <FlashClearTimer />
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
        onScrollBeginDrag={handleScrollBeginDrag}
        contentContainerStyle={contentContainerStyle}
      />
    </PaperBg>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
});
