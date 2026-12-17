import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { CircleButton } from '../../components/ui/CircleButton';
import {
  PEACH_GRADIENT_END,
  PEACH_GRADIENT_START,
} from '../../components/ui/GradientButton';
import { NumText } from '../../components/ui/NumText';
import type { ReportMode } from '../../store/useUiStore';
import { colors, layout, motion, radius, shadows } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';

const MODES: readonly { key: ReportMode; label: string }[] = [
  { key: 'week', label: '周报' },
  { key: 'month', label: '月报' },
  { key: 'year', label: '年报' },
];

const RECORD_TYPES: readonly RecordType[] = ['expense', 'income'];
const SEG_GRADIENT_COLORS = [colors.peach2, colors.coral];
const SEG_EASING = Easing.bezier(
  motion.ease[0],
  motion.ease[1],
  motion.ease[2],
  motion.ease[3],
);

interface ReportFilterBarProps {
  mode: ReportMode;
  type: RecordType;
  isCurrent: boolean;
  periodLabel: string;
  onChangeMode: (mode: ReportMode) => void;
  onChangeType: (type: RecordType) => void;
  onShiftPeriod: (delta: number) => void;
}

function ReportFilterBarInner({
  mode,
  type,
  isCurrent,
  periodLabel,
  onChangeMode,
  onChangeType,
  onShiftPeriod,
}: ReportFilterBarProps) {
  const reducedMotion = useReducedMotion();
  const { width, fontScale } = useWindowDimensions();
  const compact = width / fontScale < 380;
  const [segWidth, setSegWidth] = useState(0);
  const hasMeasuredRef = useRef(false);

  const modeIndex = MODES.findIndex(m => m.key === mode);
  const thumbX = useSharedValue(0);

  useEffect(() => {
    if (segWidth <= 0) {
      return;
    }
    const tabW = (segWidth - 8) / 3;
    const target = modeIndex * tabW;
    if (!hasMeasuredRef.current || reducedMotion) {
      hasMeasuredRef.current = true;
      thumbX.value = target;
      return;
    }
    thumbX.value = withTiming(target, {
      duration: motion.dur2,
      easing: SEG_EASING,
    });
  }, [modeIndex, reducedMotion, segWidth, thumbX]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
  }));

  const handleSegLayout = useCallback((e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) {
      setSegWidth(prev => (Math.abs(w - prev) > 1 ? w : prev));
    }
  }, []);

  const handlePrevPeriod = useCallback(() => onShiftPeriod(-1), [onShiftPeriod]);
  const handleNextPeriod = useCallback(() => onShiftPeriod(1), [onShiftPeriod]);

  return (
    <>
      {/* 周报 / 月报 / 年报 胶囊分段器 */}
      <View
        style={[styles.segContainer, shadows.card]}
        onLayout={handleSegLayout}>
        {segWidth > 0 ? (
          <Animated.View
            style={[
              styles.segThumbWrap,
              { width: (segWidth - 8) / 3 },
              thumbStyle,
            ]}>
            <LinearGradient
              colors={SEG_GRADIENT_COLORS}
              start={PEACH_GRADIENT_START}
              end={PEACH_GRADIENT_END}
              style={styles.segThumb}
            />
          </Animated.View>
        ) : null}

        {MODES.map(m => {
          const active = mode === m.key;
          return (
            <Pressable
              key={m.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => onChangeMode(m.key)}
              style={styles.segTab}>
              <Text
                style={[styles.segText, active ? styles.segTextActive : null]}>
                {m.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 期间切换 + 支出/收入胶囊 */}
      <View style={[styles.rptBar, compact ? styles.wrapped : null]}>
        <View style={[styles.periodWrap, compact ? styles.widePeriod : null]}>
          <CircleButton
            icon="chevron-left"
            variant="card"
            accessibilityLabel="上一期"
            onPress={handlePrevPeriod}
          />
          <NumText
            style={styles.periodLabel}
            numberOfLines={1}
            adjustsFontSizeToFit>
            {periodLabel}
          </NumText>
          <CircleButton
            icon="chevron-right"
            variant="card"
            disabled={isCurrent}
            accessibilityLabel="下一期"
            onPress={handleNextPeriod}
          />
        </View>

        <View style={[styles.typePill, shadows.card]}>
          {RECORD_TYPES.map(t => {
            const active = type === t;
            return (
              <Pressable
                key={t}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                hitSlop={layout.hitSlop}
                onPress={() => onChangeType(t)}
                style={[
                  styles.typePillBtn,
                  compact ? styles.compactBtn : null,
                  active
                    ? t === 'expense'
                      ? styles.typeActiveExpense
                      : styles.typeActiveIncome
                    : null,
                ]}>
                <Text
                  style={[
                    styles.typePillText,
                    active ? styles.typePillTextActive : null,
                  ]}>
                  {t === 'expense' ? '支出' : '收入'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </>
  );
}

export const ReportFilterBar = React.memo(ReportFilterBarInner);
ReportFilterBar.displayName = 'ReportFilterBar';

const styles = StyleSheet.create({
  segContainer: {
    marginHorizontal: 16,
    marginTop: 4,
    minHeight: 48,
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    flexDirection: 'row',
    position: 'relative',
  },
  segThumbWrap: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: radius.pill,
    overflow: 'hidden',
    shadowColor: colors.coral,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 4,
  },
  segThumb: {
    flex: 1,
    borderRadius: radius.pill,
  },
  segTab: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.ink2,
  },
  segTextActive: {
    color: colors.card,
  },
  rptBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
  },
  wrapped: { flexDirection: 'column', alignItems: 'stretch' },
  widePeriod: { flex: 0, justifyContent: 'space-between' },
  periodWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  periodLabel: {
    fontSize: 16,
    color: colors.ink,
    flexShrink: 1,
  },
  typePill: {
    flexDirection: 'row',
    minHeight: layout.segHeight,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    padding: 4,
  },
  typePillBtn: {
    minHeight: 28,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeActiveExpense: {
    backgroundColor: colors.expense,
  },
  typeActiveIncome: {
    backgroundColor: colors.income,
  },
  compactBtn: { flex: 1 },
  typePillText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  typePillTextActive: {
    color: colors.card,
  },
});
