import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/tokens';
import type { RecordType } from '../../../types/ledger';
import { fmtMoney } from '../../../utils/format';
import { NumText } from '../../ui/NumText';

interface AmountProps {
  type: RecordType;
  editing: boolean;
  previewCents: number | null;
  amountStr: string;
  hasOperator: boolean;
}

function RecordAmountDisplayInner({
  type,
  editing,
  previewCents,
  amountStr,
  hasOperator,
}: AmountProps) {
  return (
    <View style={styles.amountDisplay}>
      {hasOperator && previewCents && previewCents > 0 ? (
        <NumText
          style={styles.amountPreview}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          = ¥{fmtMoney(previewCents)}
        </NumText>
      ) : (
        <Text style={styles.amountLabel}>
          {editing ? '修改金额' : type === 'expense' ? '支出金额' : '收入金额'}
        </Text>
      )}
      <View style={styles.amountMainRow}>
        <NumText style={styles.amountCur}>¥</NumText>
        <NumText
          style={[
            styles.amountVal,
            amountStr === '0' ? styles.amountPlaceholder : null,
            hasOperator ? styles.amountValExpr : null,
          ]}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {amountStr}
        </NumText>
      </View>
    </View>
  );
}

export const RecordAmountDisplay = React.memo(RecordAmountDisplayInner);
RecordAmountDisplay.displayName = 'RecordAmountDisplay';

const styles = StyleSheet.create({
  amountDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'flex-end',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  amountLabel: {
    fontSize: 14,
    color: colors.ink2,
    marginRight: 'auto',
    alignSelf: 'center',
  },
  amountPlaceholder: { color: colors.ink3 },
  amountPreview: {
    maxWidth: '40%',
    fontSize: 16,
    color: colors.coral,
  },
  amountMainRow: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  amountCur: {
    fontSize: 20,
    color: colors.ink2,
  },
  amountVal: {
    flexShrink: 1,
    fontSize: 40,
    lineHeight: 44,
    color: colors.ink,
    letterSpacing: 0.5,
  },
  amountValExpr: {
    fontSize: 32,
  },
});
