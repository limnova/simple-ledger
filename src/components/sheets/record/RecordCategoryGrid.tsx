import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, layout, radius, type CategoryMeta } from '../../../theme/tokens';
import type { RecordType } from '../../../types/ledger';
import { CatIcon } from '../../icons/CatIcon';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';

const ITEMS_PER_PAGE = 10; // 5 列 × 2 行，严格锁定最大高度为 2 行
const INITIAL_WIDTH = Math.min(Dimensions.get('window').width, layout.appMaxWidth);

type GridItem =
  | { kind: 'category'; category: CategoryMeta }
  | { kind: 'add' };

export interface RecordCategoryGridProps {
  type: RecordType;
  categories: readonly CategoryMeta[];
  selectedCat: string;
  onSelectCat: (key: string) => void;
  onPressAdd: () => void;
  onLongPressCustomCat?: (category: CategoryMeta) => void;
}

/**
 * 记账面板 5 列 × 最多 2 行左右分页分类网格
 * 无论新增多少自定义分类，网格高度始终不超过 2 行，超出 10 项自动横向分页
 */
export function RecordCategoryGrid({
  type,
  categories,
  selectedCat,
  onSelectCat,
  onPressAdd,
  onLongPressCustomCat,
}: RecordCategoryGridProps) {
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [pageWidth, setPageWidth] = useState(INITIAL_WIDTH);
  const [activePage, setActivePage] = useState(0);

  const pages = useMemo<GridItem[][]>(() => {
    const items: GridItem[] = [
      ...categories.map(category => ({ kind: 'category' as const, category })),
      { kind: 'add' as const },
    ];
    const chunks: GridItem[][] = [];
    for (let i = 0; i < items.length; i += ITEMS_PER_PAGE) {
      chunks.push(items.slice(i, i + ITEMS_PER_PAGE));
    }
    return chunks;
  }, [categories]);

  const selectedPageIndex = useMemo(() => {
    const idx = categories.findIndex(c => c.key === selectedCat);
    return idx >= 0 ? Math.floor(idx / ITEMS_PER_PAGE) : 0;
  }, [categories, selectedCat]);

  useEffect(() => {
    const clampedPage = Math.min(selectedPageIndex, Math.max(pages.length - 1, 0));
    setActivePage(clampedPage);
    if (pageWidth > 0) {
      scrollRef.current?.scrollTo({
        x: clampedPage * pageWidth,
        animated: false,
      });
    }
  }, [type, selectedPageIndex, pages.length, pageWidth]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - pageWidth) > 1) {
      setPageWidth(w);
    }
  };

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (pageWidth <= 0) {
      return;
    }
    const nextPage = Math.round(e.nativeEvent.contentOffset.x / pageWidth);
    setActivePage(Math.max(0, Math.min(nextPage, pages.length - 1)));
  };

  const showPagerDots = pages.length > 1;

  return (
    <View onLayout={handleLayout}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumEnd}
        scrollEventThrottle={16}>
        {pages.map((pageItems, pageIdx) => (
          <View
            key={`${type}-p${pageIdx}`}
            style={[styles.catGrid, { width: pageWidth }]}>
            {pageItems.map(item => {
              if (item.kind === 'add') {
                return (
                  <AppPressable
                    key="__add_category__"
                    onPress={onPressAdd}
                    accessibilityLabel="新增分类"
                    style={styles.catBtn}
                    pressedStyle={styles.catBtnPressed}>
                    <View style={styles.addCircle}>
                      <UiIcon name="plus" size={20} color={colors.ink3} />
                    </View>
                    <Text style={styles.addLabel} numberOfLines={1}>
                      新增
                    </Text>
                  </AppPressable>
                );
              }

              const c = item.category;
              const selected = c.key === selectedCat;
              return (
                <AppPressable
                  key={c.key}
                  onPress={() => onSelectCat(c.key)}
                  onLongPress={
                    c.isCustom && onLongPressCustomCat
                      ? () => onLongPressCustomCat(c)
                      : undefined
                  }
                  delayLongPress={450}
                  style={styles.catBtn}
                  pressedStyle={styles.catBtnPressed}>
                  <View
                    style={[
                      styles.catCircle,
                      selected && styles.catCircleSelected,
                      selected && {
                        backgroundColor: c.fill,
                        borderColor: c.color,
                      },
                    ]}>
                    <CatIcon
                      name={c.icon}
                      color={c.color}
                      fill={c.fill}
                      size={32}
                    />
                  </View>
                  <Text
                    style={[styles.catLabel, selected && { color: c.color }]}
                    numberOfLines={1}>
                    {c.name}
                  </Text>
                </AppPressable>
              );
            })}
          </View>
        ))}
      </ScrollView>

      {showPagerDots ? (
        <View style={styles.dotsRow}>
          {pages.map((_, idx) => {
            const active = idx === activePage;
            return (
              <View
                key={idx}
                style={[styles.dot, active && styles.dotActive]}
              />
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 6,
  },
  catBtn: {
    width: '20%',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
  },
  catBtnPressed: {
    transform: [{ scale: 0.94 }],
  },
  catCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catCircleSelected: {
    borderWidth: 2,
  },
  catLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink2,
  },
  addCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.fillSoft,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.line3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink3,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingBottom: 4,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.line2,
  },
  dotActive: {
    width: 14,
    backgroundColor: colors.coral,
  },
});
