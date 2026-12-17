import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import {
  colors,
  layout,
  radius,
  type CategoryMeta,
} from '../../../theme/tokens';
import type { RecordType } from '../../../types/ledger';
import { CategoryBadge } from '../../icons/CategoryBadge';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';

const ITEMS_PER_PAGE = 10; // 5 列 × 2 行，严格锁定最大高度为 2 行
const INITIAL_WIDTH = Math.min(
  Dimensions.get('window').width,
  layout.appMaxWidth,
);

type GridItem = { kind: 'category'; category: CategoryMeta } | { kind: 'add' };

interface CategoryCellProps {
  category: CategoryMeta;
  selected: boolean;
  onSelect: (key: string) => void;
  onLongPress?: (category: CategoryMeta) => void;
}

const CategoryCell = React.memo(function CategoryCellInner({
  category,
  selected,
  onSelect,
  onLongPress,
}: CategoryCellProps) {
  const handlePress = useCallback(
    () => onSelect(category.key),
    [category.key, onSelect],
  );
  const handleLongPress = useCallback(
    () => onLongPress?.(category),
    [category, onLongPress],
  );

  return (
    <AppPressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={category.name}
      onPress={handlePress}
      onLongPress={category.isCustom && onLongPress ? handleLongPress : undefined}
      delayLongPress={450}
      style={styles.catBtn}
      pressedStyle={styles.catBtnPressed}>
      <CategoryBadge
        name={category.icon}
        color={category.color}
        fill={category.fill}
        selected={selected}
      />
      <Text
        style={[styles.catLabel, selected ? { color: category.color } : null]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.85}>
        {category.name}
      </Text>
    </AppPressable>
  );
});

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
function RecordCategoryGridInner({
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
    const clampedPage = Math.min(
      selectedPageIndex,
      Math.max(pages.length - 1, 0),
    );
    setActivePage(clampedPage);
    if (pageWidth > 0) {
      scrollRef.current?.scrollTo({
        x: clampedPage * pageWidth,
        animated: false,
      });
    }
  }, [type, selectedPageIndex, pages.length, pageWidth]);

  const handleLayout = useCallback((e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) {
      setPageWidth(prev => (Math.abs(w - prev) > 1 ? w : prev));
    }
  }, []);

  const handleMomentumEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (pageWidth <= 0) {
        return;
      }
      const nextPage = Math.round(e.nativeEvent.contentOffset.x / pageWidth);
      setActivePage(Math.max(0, Math.min(nextPage, pages.length - 1)));
    },
    [pageWidth, pages.length],
  );

  const pageContainerStyle = useMemo(
    () => [styles.catGrid, { width: pageWidth }],
    [pageWidth],
  );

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
          <View key={`${type}-p${pageIdx}`} style={pageContainerStyle}>
            {pageItems.map(item => {
              if (item.kind === 'add') {
                return (
                  <AppPressable
                    key="__add_category__"
                    onPress={onPressAdd}
                    accessibilityLabel="新增分类"
                    accessibilityRole="button"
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
              return (
                <CategoryCell
                  key={c.key}
                  category={c}
                  selected={c.key === selectedCat}
                  onSelect={onSelectCat}
                  onLongPress={onLongPressCustomCat}
                />
              );
            })}
          </View>
        ))}
      </ScrollView>

      {showPagerDots ? (
        <View style={styles.dotsRow}>
          {pages.map((_, idx) => (
            <View
              key={idx}
              style={[styles.dot, idx === activePage ? styles.dotActive : null]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

export const RecordCategoryGrid = React.memo(RecordCategoryGridInner);
RecordCategoryGrid.displayName = 'RecordCategoryGrid';

const styles = StyleSheet.create({
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 4,
  },
  catBtn: {
    width: '20%',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  catBtnPressed: {
    transform: [{ scale: 0.94 }],
  },
  catLabel: {
    fontSize: 14,
    lineHeight: 20,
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
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: colors.ink2,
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
