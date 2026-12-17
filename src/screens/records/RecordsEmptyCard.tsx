import React from 'react';
import { StyleSheet, View } from 'react-native';
import { EmptyState } from '../../components/ui/EmptyState';
import { colors, radius, shadows } from '../../theme/tokens';

interface RecordsEmptyCardProps {
  hasActiveFilter: boolean;
  isCurMonth: boolean;
  onAction: () => void;
}

function RecordsEmptyCardInner({
  hasActiveFilter,
  isCurMonth,
  onAction,
}: RecordsEmptyCardProps) {
  return (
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
        onAction={onAction}
      />
    </View>
  );
}

export const RecordsEmptyCard = React.memo(RecordsEmptyCardInner);
RecordsEmptyCard.displayName = 'RecordsEmptyCard';

const styles = StyleSheet.create({
  emptyCard: {
    marginHorizontal: 16,
    marginTop: 4,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    ...shadows.card,
  },
});
