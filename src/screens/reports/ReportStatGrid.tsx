import React from 'react';
import { Text, View } from 'react-native';
import { Card } from '../../components/ui/Card';
import { AmountMask, MoneyText } from '../../components/ui/MoneyText';
import { NumText } from '../../components/ui/NumText';
import { colors } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { cn } from '../../utils/cn';
import { fmtMoney } from '../../utils/format';

interface ReportStatGridProps {
  periodWord: string;
  typeWord: string;
  cmpWord: string;
  avgWord: string;
  type: RecordType;
  total: number;
  avg: number;
  delta: number;
  balance: number;
  privacy: boolean;
}

export function ReportStatGrid({
  periodWord,
  typeWord,
  cmpWord,
  avgWord,
  type,
  total,
  avg,
  delta,
  balance,
  privacy,
}: ReportStatGridProps) {
  const isDeltaGood = type === 'expense' ? delta <= 0 : delta >= 0;
  const deltaTextClass =
    delta === 0 ? undefined : isDeltaGood ? 'text-ok' : 'text-danger';
  const deltaSign = delta > 0 ? '+' : delta < 0 ? '-' : '';

  return (
    <Card className="mx-s4 mt-s3 py-s2 px-s4">
      <View className="flex-row">
        <View className="flex-1 py-s3 gap-s1 border-r border-dashed border-line-2 pr-s4 border-b border-line-2">
          <View className="flex-row items-center gap-s2">
            <View className="w-[3px] h-s3 rounded-[2px] bg-coral" />
            <Text className="text-[12px] text-ink-2">
              {periodWord}
              {typeWord}（元）
            </Text>
          </View>
          <MoneyText
            cents={total}
            className="text-num-lg text-ink"
            maskColor={colors.ink}
            maskMinHeight={28}
          />
        </View>

        <View className="flex-1 py-s3 gap-s1 pl-s4 border-b border-dashed border-line-2">
          <View className="flex-row items-center gap-s2">
            <View className="w-[3px] h-s3 rounded-[2px] bg-coral" />
            <Text className="text-[12px] text-ink-2">
              {avgWord}
              {typeWord}（元）
            </Text>
          </View>
          <MoneyText
            cents={avg}
            className="text-num-lg text-ink"
            maskColor={colors.ink}
            maskMinHeight={28}
          />
        </View>
      </View>

      <View className="flex-row">
        <View className="flex-1 py-s3 gap-s1 border-r border-dashed border-line-2 pr-s4">
          <View className="flex-row items-center gap-s2">
            <View className="w-[3px] h-s3 rounded-[2px] bg-coral" />
            <Text className="text-[12px] text-ink-2">
              比{cmpWord}
              {typeWord}（元）
            </Text>
          </View>
          {privacy ? (
            <AmountMask color={colors.ink} minHeight={28} />
          ) : (
            <NumText className={cn('text-num-lg text-ink', deltaTextClass)}>
              {deltaSign}
              {fmtMoney(Math.abs(delta))}
            </NumText>
          )}
        </View>

        <View className="flex-1 py-s3 gap-s1 pl-s4">
          <View className="flex-row items-center gap-s2">
            <View className="w-[3px] h-s3 rounded-[2px] bg-coral" />
            <Text className="text-[12px] text-ink-2">收支结余（元）</Text>
          </View>
          <MoneyText
            cents={balance}
            className={cn('text-num-lg text-ink', !privacy && balance < 0 && 'text-danger')}
            maskColor={colors.ink}
            maskMinHeight={28}
          />
        </View>
      </View>
    </Card>
  );
}
