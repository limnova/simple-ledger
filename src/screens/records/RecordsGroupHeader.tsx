import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors, typography } from '../../theme/tokens';
import { SHORT_THRESHOLD_CENTS } from '../../utils/format';
import type { ListRowItem } from './useRecordsList';

type Header = Extract<ListRowItem, { kind: 'header' }>;

function DayAmount({ label, cents }: { label: string; cents: number }) {
  if (cents <= 0) {
    return null;
  }
  return (
    <View style={styles.daySumPart}>
      <Text style={styles.daySumText}>{label} </Text>
      <MoneyText
        cents={cents}
        short={cents >= SHORT_THRESHOLD_CENTS}
        style={styles.daySumNum}
        maskColor={colors.ink3}
        maskDotSize={3.5}
      />
    </View>
  );
}

function RecordsGroupHeaderInner({ item }: { item: Header }) {
  return (
    <View style={styles.dayHead}>
      <NumText style={styles.dayHeadTitle}>{item.title}</NumText>
      {typeof item.countOnly === 'number' ? (
        <Text style={styles.daySumText}>
          <NumText style={styles.daySumNum}>{item.countOnly}</NumText> 笔
        </Text>
      ) : (
        <View style={styles.daySumRow}>
          <DayAmount label="支" cents={item.dayOut} />
          {item.dayOut > 0 && item.dayIn > 0 ? (
            <Text style={styles.daySumText}> · </Text>
          ) : null}
          <DayAmount label="收" cents={item.dayIn} />
        </View>
      )}
    </View>
  );
}

export const RecordsGroupHeader = React.memo(RecordsGroupHeaderInner);
RecordsGroupHeader.displayName = 'RecordsGroupHeader';

const styles = StyleSheet.create({
  dayHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: 12,
    rowGap: 4,
    paddingHorizontal: 16,
    paddingBottom: 8,
    paddingTop: 4,
  },
  dayHeadTitle: { fontSize: 14, lineHeight: 20, color: colors.ink2 },
  daySumRow: { flexDirection: 'row', alignItems: 'center' },
  daySumPart: { flexDirection: 'row', alignItems: 'center' },
  daySumText: { fontSize: 12, color: colors.ink3 },
  daySumNum: {
    fontSize: 14,
    color: colors.ink2,
    fontFamily: typography.numFamily.medium,
  },
});
