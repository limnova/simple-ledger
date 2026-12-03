import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { FlashList, type FlashListRef } from '@shopify/flash-list';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { EmptyArt } from '../components/icons/EmptyArt';
import { UiIcon } from '../components/icons/UiIcon';
import { SwipeableBillRow } from '../components/records/SwipeableBillRow';
import { AppPressable } from '../components/ui/AppPressable';
import { CircleButton } from '../components/ui/CircleButton';
import { MoneyText } from '../components/ui/MoneyText';
import { PaperBg } from '../components/ui/PaperBg';
import { useLedgerStore } from '../store/useLedgerStore';
import { useUiStore, type TypeFilter } from '../store/useUiStore';
import { colors, layout, radius, shadows } from '../theme/tokens';
import type { LedgerRecord } from '../types/ledger';
import { fmtMoney } from '../utils/format';
import {
  catOf,
  currentMonth,
  dayLabel,
  MASK_TEXT,
  monthLabel,
  monthRecords,
  sumByType,
  todayStr,
} from '../utils/ledger';

type ListRowItem =
  | {
      kind: 'header';
      key: string;
      title: string;
      dayOut: number;
      dayIn: number;
      countOnly?: number;
    }
  | {
      kind: 'record';
      key: string;
      record: LedgerRecord;
      isFirst: boolean;
      isLast: boolean;
    };

const BARCODE_BARS = [
  { x: 0, w: 2 },
  { x: 4, w: 1 },
  { x: 8, w: 3 },
  { x: 13, w: 2 },
  { x: 17, w: 1 },
  { x: 21, w: 3 },
  { x: 26, w: 2 },
  { x: 30, w: 1 },
  { x: 34, w: 3 },
  { x: 39, w: 2 },
  { x: 43, w: 1 },
  { x: 47, w: 3 },
  { x: 52, w: 2 },
  { x: 56, w: 1 },
  { x: 60, w: 3 },
];

function ReceiptSawtooth() {
  const [width, setWidth] = useState(340);

  const path = useMemo(() => {
    const tooth = 14;
    const h = 8;
    const count = Math.ceil(width / tooth) + 1;
    let d = `M 0 0 L ${width} 0 L ${width} ${h}`;
    for (let i = count; i >= 0; i--) {
      const x1 = i * tooth;
      const xm = x1 - tooth / 2;
      const x0 = x1 - tooth;
      d += ` L ${xm} 0 L ${x0} ${h}`;
    }
    d += ' Z';
    return d;
  }, [width]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const nextW = e.nativeEvent.layout.width;
    if (nextW > 0 && Math.abs(nextW - width) > 1) {
      setWidth(nextW);
    }
  };

  return (
    <View style={styles.sawtoothWrap} onLayout={handleLayout}>
      <Svg width={width} height={8} viewBox={`0 0 ${width} 8`}>
        <Path d={path} fill={colors.card} />
      </Svg>
    </View>
  );
}

export function RecordsScreen() {
  const insets = useSafeAreaInsets();
  const [openSwipeId, setOpenSwipeId] = useState<string | null>(null);
  const listRef = useRef<FlashListRef<ListRowItem>>(null);

  const records = useLedgerStore(s => s.records);
  const privacy = useLedgerStore(s => s.privacy);
  const togglePrivacy = useLedgerStore(s => s.togglePrivacy);
  const deleteRecord = useLedgerStore(s => s.deleteRecord);
  const restoreRecord = useLedgerStore(s => s.restoreRecord);

  const month = useUiStore(s => s.recordsMonth);
  const typeFilter = useUiStore(s => s.recordsTypeFilter);
  const catFilter = useUiStore(s => s.recordsCatFilter);
  const search = useUiStore(s => s.recordsSearch);
  const sort = useUiStore(s => s.recordsSort);
  const scrollNonce = useUiStore(s => s.recordsScrollNonce);
  const flashRecordId = useUiStore(s => s.flashRecordId);

  const setRecordsMonth = useUiStore(s => s.setRecordsMonth);
  const setRecordsTypeFilter = useUiStore(s => s.setRecordsTypeFilter);
  const setRecordsCatFilter = useUiStore(s => s.setRecordsCatFilter);
  const setRecordsSearch = useUiStore(s => s.setRecordsSearch);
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

  const curMo = currentMonth();
  const today = todayStr();
  const isCurMonth = month.y === curMo.y && month.m === curMo.m;

  const { todayOut, monthOut, monthIn, rows } = useMemo(() => {
    const tOut = sumByType(
      records.filter(r => r.date === today),
      'expense',
    );
    const mAll = monthRecords(records, month);
    const mOut = sumByType(mAll, 'expense');
    const mIn = sumByType(mAll, 'income');

    let filtered = mAll;
    if (typeFilter !== 'all') {
      filtered = filtered.filter(r => r.type === typeFilter);
    }
    if (catFilter && typeFilter !== 'all') {
      filtered = filtered.filter(r => r.cat === catFilter && r.type === typeFilter);
    }
    const q = search.trim().toLowerCase();
    if (q) {
      filtered = filtered.filter(
        r =>
          (r.note || '').toLowerCase().includes(q) ||
          catOf(r.type, r.cat).name.includes(q),
      );
    }

    const sorted = [...filtered].sort(
      sort === 'time'
        ? (a, b) => b.date.localeCompare(a.date) || b.ts - a.ts
        : (a, b) => b.amount - a.amount,
    );

    const flat: ListRowItem[] = [];
    if (sort === 'time') {
      const groups = new Map<string, LedgerRecord[]>();
      sorted.forEach(r => {
        const list = groups.get(r.date);
        if (list) {
          list.push(r);
        } else {
          groups.set(r.date, [r]);
        }
      });
      groups.forEach((items, date) => {
        flat.push({
          kind: 'header',
          key: `h-${date}`,
          title: dayLabel(date),
          dayOut: sumByType(items, 'expense'),
          dayIn: sumByType(items, 'income'),
        });
        items.forEach((record, idx) => {
          flat.push({
            kind: 'record',
            key: record.id,
            record,
            isFirst: idx === 0,
            isLast: idx === items.length - 1,
          });
        });
      });
    } else if (sorted.length > 0) {
      flat.push({
        kind: 'header',
        key: 'h-amount',
        title: '按金额从高到低',
        dayOut: 0,
        dayIn: 0,
        countOnly: sorted.length,
      });
      sorted.forEach((record, idx) => {
        flat.push({
          kind: 'record',
          key: record.id,
          record,
          isFirst: idx === 0,
          isLast: idx === sorted.length - 1,
        });
      });
    }

    return { todayOut: tOut, monthOut: mOut, monthIn: mIn, rows: flat };
  }, [catFilter, month, records, search, sort, today, typeFilter]);

  const shiftMonth = useCallback(
    (delta: number) => {
      let { y, m } = month;
      m += delta;
      if (m < 1) {
        m = 12;
        y -= 1;
      } else if (m > 12) {
        m = 1;
        y += 1;
      }
      if (y > curMo.y || (y === curMo.y && m > curMo.m)) {
        showToast('还没到这个月哦');
        return;
      }
      setOpenSwipeId(null);
      setRecordsMonth({ y, m });
    },
    [curMo.m, curMo.y, month, setRecordsMonth, showToast],
  );

  const handleTogglePrivacy = useCallback(() => {
    const next = !privacy;
    togglePrivacy();
    showToast(next ? '金额已隐藏' : '金额已显示');
  }, [privacy, showToast, togglePrivacy]);

  const handlePressRow = useCallback(
    (rec: LedgerRecord) => {
      openDetailSheet(rec.id);
    },
    [openDetailSheet],
  );

  const handleEditRow = useCallback(
    (rec: LedgerRecord) => {
      openRecordSheet(rec, false);
    },
    [openRecordSheet],
  );

  const handleDeleteRow = useCallback(
    (rec: LedgerRecord) => {
      const removed = deleteRecord(rec.id);
      if (!removed) {
        return;
      }
      const c = catOf(removed.record.type, removed.record.cat);
      const amtLabel = privacy ? MASK_TEXT : `¥${fmtMoney(removed.record.amount)}`;
      showToast(`已删除「${c.name} ${amtLabel}」`, {
        onUndo: () => {
          restoreRecord(removed.record, removed.index);
          setFlashRecordId(removed.record.id);
          showToast('已恢复这笔账单');
        },
      });
    },
    [deleteRecord, privacy, restoreRecord, setFlashRecordId, showToast],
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

  const listHeader = useMemo(() => {
    const activeCatMeta =
      catFilter && typeFilter !== 'all' ? catOf(typeFilter, catFilter) : null;

    return (
      <View>
        {/* 页头 */}
        <View style={[styles.pageHead, { paddingTop: insets.top + 12 }]}>
          <Text style={styles.pageTitle}>流水</Text>
        </View>

        {/* 今日小票卡 */}
        <View style={styles.receiptOuter}>
          <View style={styles.receipt}>
            <View style={styles.rcTop}>
              <Text style={styles.rcLabel}>今日支出（元）</Text>
              <CircleButton
                icon={privacy ? 'eye-off' : 'eye'}
                variant="inkEye"
                accessibilityLabel={privacy ? '显示金额' : '隐藏金额'}
                onPress={handleTogglePrivacy}
              />
            </View>

            <View style={styles.rcAmountWrap}>
              <MoneyText
                cents={todayOut}
                animated
                style={styles.rcAmount}
                maskVariant="lg"
                maskColor={colors.ink}
                maskMinHeight={44}
              />
            </View>

            {/* 撕裂线 */}
            <View style={styles.rcPerf}>
              <View style={styles.notchLeft} />
              <View style={styles.perfDash} />
              <View style={styles.notchRight} />
            </View>

            <View style={styles.rcRow}>
              <View style={styles.rcCell}>
                <Text style={styles.rcCellLabel}>
                  {isCurMonth ? '本月' : `${month.m}月`}支出（元）
                </Text>
                <MoneyText
                  cents={monthOut}
                  style={[styles.rcCellVal, { color: colors.expense }]}
                  maskColor={colors.expense}
                  maskDotSize={5.5}
                  maskMinHeight={28}
                />
              </View>
              <View style={[styles.rcCell, styles.rcCellRight]}>
                <Text style={styles.rcCellLabel}>
                  {isCurMonth ? '本月' : `${month.m}月`}收入（元）
                </Text>
                <MoneyText
                  cents={monthIn}
                  style={[styles.rcCellVal, { color: colors.income }]}
                  maskColor={colors.income}
                  maskDotSize={5.5}
                  maskMinHeight={28}
                />
              </View>
            </View>

            <View style={styles.rcFoot}>
              <Svg width={64} height={16} viewBox="0 0 64 16">
                {BARCODE_BARS.map((b, idx) => (
                  <Rect
                    key={idx}
                    x={b.x}
                    y={0}
                    width={b.w}
                    height={16}
                    fill={colors.ink}
                    opacity={0.28}
                  />
                ))}
              </Svg>
              <Text style={styles.rcFootText}>JIANZHANG · DAILY LEDGER</Text>
            </View>
          </View>
          <ReceiptSawtooth />
        </View>

        {/* 筛选工具区 */}
        <View style={styles.tools}>
          <View style={styles.monthRow}>
            <CircleButton
              icon="chevron-left"
              variant="card"
              accessibilityLabel="上个月"
              onPress={() => shiftMonth(-1)}
            />
            <Text style={styles.monthLabel}>{monthLabel(month)}</Text>
            <CircleButton
              icon="chevron-right"
              variant="card"
              accessibilityLabel="下个月"
              onPress={() => shiftMonth(1)}
            />
            <AppPressable
              onPress={toggleRecordsSort}
              style={[styles.sortBtn, shadows.card]}
              pressedStyle={styles.pressedSoft}>
              <UiIcon name="sort" size={16} color={colors.ink3} />
              <Text style={styles.sortText}>{sort === 'time' ? '最新' : '金额'}</Text>
            </AppPressable>
          </View>

          <View style={[styles.searchBox, shadows.card]}>
            <UiIcon name="search" size={16} color={colors.ink3} />
            <TextInput
              value={search}
              onChangeText={setRecordsSearch}
              placeholder="搜索备注或分类…"
              placeholderTextColor={colors.ink3}
              returnKeyType="search"
              style={styles.searchInput}
            />
            {search.length > 0 ? (
              <Pressable
                hitSlop={8}
                onPress={() => setRecordsSearch('')}
                accessibilityLabel="清空搜索">
                <UiIcon name="x" size={16} color={colors.ink3} />
              </Pressable>
            ) : null}
          </View>

          <View style={styles.chipRow}>
            {(
              [
                { key: 'all', label: '全部' },
                { key: 'expense', label: '支出' },
                { key: 'income', label: '收入' },
              ] as Array<{ key: TypeFilter; label: string }>
            ).map(item => {
              const active = typeFilter === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setRecordsTypeFilter(item.key)}
                  style={[styles.chip, shadows.card, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}

            {activeCatMeta ? (
              <Pressable
                onPress={() => setRecordsCatFilter(null)}
                style={[styles.chip, styles.chipCat, shadows.card]}>
                <Text style={styles.chipCatText}>{activeCatMeta.name}</Text>
                <UiIcon name="x" size={14} color={colors.coral} />
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    );
  }, [
    catFilter,
    handleTogglePrivacy,
    insets.top,
    isCurMonth,
    month,
    monthIn,
    monthOut,
    privacy,
    search,
    setRecordsCatFilter,
    setRecordsSearch,
    setRecordsTypeFilter,
    shiftMonth,
    sort,
    todayOut,
    toggleRecordsSort,
    typeFilter,
  ]);

  const listEmpty = useMemo(
    () => (
      <View style={styles.emptyWrap}>
        <EmptyArt size={120} />
        <Text style={styles.emptyText}>这个月还没有符合条件的账单</Text>
        <AppPressable
          onPress={() => openRecordSheet()}
          style={styles.emptyBtn}
          pressedStyle={{ opacity: 0.9 }}>
          <LinearGradient
            colors={[colors.peach1, colors.peach2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.emptyBtnGrad}>
            <Text style={styles.emptyBtnText}>记一笔</Text>
          </LinearGradient>
        </AppPressable>
      </View>
    ),
    [openRecordSheet],
  );

  return (
    <PaperBg style={styles.screen}>
      <FlashList
        ref={listRef}
        data={rows}
        renderItem={renderItem}
        keyExtractor={item => item.key}
        getItemType={item => item.kind}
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
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  pageHead: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  pageTitle: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
    lineHeight: 25,
  },
  receiptOuter: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 20,
  },
  receipt: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 12,
    shadowColor: '#2b2a33',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  sawtoothWrap: {
    width: '100%',
    height: 8,
    overflow: 'hidden',
  },
  rcTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rcLabel: {
    fontSize: 12,
    color: colors.ink2,
    letterSpacing: 0.5,
  },
  rcAmountWrap: {
    marginTop: 4,
    marginBottom: 12,
    minHeight: 44,
    justifyContent: 'center',
  },
  rcAmount: {
    fontSize: 40,
    lineHeight: 44,
    color: colors.ink,
    letterSpacing: 1,
  },
  rcPerf: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: -16,
  },
  notchLeft: {
    width: 9,
    height: 18,
    backgroundColor: colors.bg,
    borderTopRightRadius: 9,
    borderBottomRightRadius: 9,
  },
  notchRight: {
    width: 9,
    height: 18,
    backgroundColor: colors.bg,
    borderTopLeftRadius: 9,
    borderBottomLeftRadius: 9,
  },
  perfDash: {
    flex: 1,
    height: 1,
    marginHorizontal: 4,
    borderTopWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.line3,
  },
  rcRow: {
    flexDirection: 'row',
  },
  rcCell: {
    flex: 1,
    paddingTop: 12,
    gap: 2,
  },
  rcCellRight: {
    borderLeftWidth: 1,
    borderStyle: 'dashed',
    borderLeftColor: colors.line2,
    paddingLeft: 16,
  },
  rcCellLabel: {
    fontSize: 12,
    color: colors.ink3,
  },
  rcCellVal: {
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: 0.5,
  },
  rcFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  rcFootText: {
    fontSize: 11,
    letterSpacing: 2,
    color: colors.ink3,
    fontFamily: 'BarlowSemiCondensed-Regular',
  },
  tools: {
    marginHorizontal: 16,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
    minWidth: 104,
    textAlign: 'center',
  },
  sortBtn: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    height: layout.chipHeight,
    paddingHorizontal: 12,
  },
  sortText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  pressedSoft: {
    backgroundColor: colors.fillSoft,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: layout.buttonHeight,
    backgroundColor: colors.card,
    borderRadius: radius.ctrl,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 0,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 12,
  },
  chip: {
    height: layout.chipHeight,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.coral,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  chipTextActive: {
    color: '#ffffff',
  },
  chipCat: {
    gap: 4,
  },
  chipCatText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.coral,
  },
  dayHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 6,
    paddingTop: 2,
  },
  dayHeadTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink2,
  },
  daySumRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  daySumPart: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  daySumText: {
    fontSize: 12,
    color: colors.ink3,
  },
  daySumNum: {
    fontSize: 12,
    color: colors.ink3,
    fontFamily: 'BarlowSemiCondensed-Medium',
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 12,
    color: colors.ink3,
    marginTop: 4,
    marginBottom: 16,
  },
  emptyBtn: {
    borderRadius: radius.ctrl,
    overflow: 'hidden',
    shadowColor: '#f08150',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 4,
  },
  emptyBtnGrad: {
    height: layout.buttonHeight,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});
