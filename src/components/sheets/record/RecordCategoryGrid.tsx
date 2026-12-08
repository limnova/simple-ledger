import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { colors, layout } from '../../../theme/tokens';
import type { CategoryMeta, RecordType } from '../../../types/ledger';
import { cn } from '../../../utils/cn';
import { triggerHaptic } from '../../../utils/haptics';
import { CatIcon } from '../../icons/CatIcon';
import { UiIcon } from '../../icons/UiIcon';
import { AppPressable } from '../../ui/AppPressable';

const ITEMS_PER_PAGE = 10; // 5 列 × 2 行，严格锁定最大高度为 2 行
const INITIAL_WIDTH = Math.min(Dimensions.get('window').width, layout.appMaxWidth);

const CAT_PRESSED = { transform: [{ scale: 0.94 }] } as const;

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
    const nextPage = Math.max(
      0,
      Math.min(Math.round(e.nativeEvent.contentOffset.x / pageWidth), pages.length - 1),
    );
    if (nextPage !== activePage) {
      triggerHaptic('selection');
    }
    setActivePage(nextPage);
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
            className="flex-row flex-wrap px-s3 pt-s1 pb-[6px]"
            style={{ width: pageWidth }}>
            {pageItems.map(item => {
              if (item.kind === 'add') {
                return (
                  <AppPressable
                    key="__add_category__"
                    onPress={onPressAdd}
                    accessibilityLabel="新增分类"
                    className="w-1/5 items-center gap-[5px] py-[6px]"
                    pressedStyle={CAT_PRESSED}>
                    <View className="w-11 h-11 rounded-full bg-fill-soft border-[1.5px] border-dashed border-line-3 items-center justify-center">
                      <UiIcon name="plus" size={20} color={colors.ink3} />
                    </View>
                    <Text className="text-[12px] font-medium text-ink-3" numberOfLines={1}>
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
                      ? () => {
                          triggerHaptic('selection');
                          onLongPressCustomCat(c);
                        }
                      : undefined
                  }
                  accessibilityState={{ selected }}
                  accessibilityHint={
                    c.isCustom ? '长按可管理该分类' : undefined
                  }
                  delayLongPress={450}
                  className="w-1/5 items-center gap-[5px] py-[6px]"
                  pressedStyle={CAT_PRESSED}>
                  <View
                    className={cn(
                      'w-11 h-11 rounded-full bg-bg items-center justify-center',
                      selected && 'border-2',
                    )}
                    style={
                      selected
                        ? { backgroundColor: c.fill, borderColor: c.color }
                        : undefined
                    }>
                    <CatIcon
                      name={c.icon}
                      color={c.color}
                      fill={c.fill}
                      size={32}
                    />
                  </View>
                  <Text
                    className={cn('text-[12px] font-medium text-ink-2')}
                    style={selected ? { color: c.color } : undefined}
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
        <View className="flex-row items-center justify-center gap-[5px] pb-s1">
          {pages.map((_, idx) => {
            const active = idx === activePage;
            return (
              <View
                key={idx}
                className={cn(
                  'w-[5px] h-[5px] rounded-pill bg-line-2',
                  active && 'w-[14px] bg-coral',
                )}
              />
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
