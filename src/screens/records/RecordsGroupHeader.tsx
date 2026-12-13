import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors } from '../../theme/tokens';
import type { ListRowItem } from './useRecordsList';

type Header = Extract<ListRowItem, { kind: 'header' }>;

function DayAmount({ label, cents }: { label: string; cents: number }) {
  if (cents <= 0) return null;
  return (
    <View style={styles.daySumPart}>
      <Text style={styles.daySumText}>{label} </Text>
      <MoneyText
        cents={cents}
        short={cents >= 1000000}
        style={styles.daySumNum}
        maskColor={colors.ink3}
        maskDotSize={3.5}
      />
    </View>
  );
}

export function RecordsGroupHeader({ item }: { item: Header }) {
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
    fontFamily: 'BarlowSemiCondensed-Medium',
  },
});
