import React, { useEffect, useState } from 'react';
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
import { NumText } from '../../components/ui/NumText';
import type { ReportMode } from '../../store/useUiStore';
import { colors, layout, motion, radius, shadows } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';

const MODES: Array<{ key: ReportMode; label: string }> = [
  { key: 'week', label: '周报' },
  { key: 'month', label: '月报' },
  { key: 'year', label: '年报' },
];

const RECORD_TYPES: RecordType[] = ['expense', 'income'];

interface ReportFilterBarProps {
  mode: ReportMode;
  type: RecordType;
  isCurrent: boolean;
  periodLabel: string;
  onChangeMode: (mode: ReportMode) => void;
  onChangeType: (type: RecordType) => void;
  onShiftPeriod: (delta: number) => void;
}

export function ReportFilterBar({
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

  const modeIndex = MODES.findIndex(m => m.key === mode);
  const thumbX = useSharedValue(0);

  useEffect(() => {
    if (segWidth <= 0) {
      return;
    }
    const tabW = (segWidth - 8) / 3;
    const target = modeIndex * tabW;
    thumbX.value = reducedMotion
      ? target
      : withTiming(target, {
          duration: motion.dur2,
          easing: Easing.bezier(0.32, 0.72, 0.28, 1),
        });
  }, [modeIndex, reducedMotion, segWidth, thumbX]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
  }));

  const handleSegLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - segWidth) > 1) {
      setSegWidth(w);
    }
  };

  return (
    <>
      {/* 周报 / 月报 / 年报 胶囊分段器 */}
      <View
        style={[styles.segContainer, shadows.card]}
        onLayout={handleSegLayout}
      >
        {segWidth > 0 ? (
          <Animated.View
            style={[
              styles.segThumbWrap,
              { width: (segWidth - 8) / 3 },
              thumbStyle,
            ]}
          >
            <LinearGradient
              colors={[colors.peach2, colors.coral]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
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
              style={styles.segTab}
            >
              <Text style={[styles.segText, active && styles.segTextActive]}>
                {m.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 期间切换 + 支出/收入胶囊 */}
      <View style={[styles.rptBar, compact && styles.wrapped]}>
        <View style={[styles.periodWrap, compact && styles.widePeriod]}>
          <CircleButton
            icon="chevron-left"
            variant="card"
            accessibilityLabel="上一期"
            onPress={() => onShiftPeriod(-1)}
          />
          <NumText
            style={styles.periodLabel}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {periodLabel}
          </NumText>
          <CircleButton
            icon="chevron-right"
            variant="card"
            disabled={isCurrent}
            accessibilityLabel="下一期"
            onPress={() => onShiftPeriod(1)}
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
                  compact && styles.compactBtn,
                  active && { backgroundColor: colors[t] },
                ]}
              >
                <Text
                  style={[
                    styles.typePillText,
                    active && styles.typePillTextActive,
                  ]}
                >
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
    color: '#ffffff',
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
  compactBtn: { flex: 1 },
  typePillText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink2,
  },
  typePillTextActive: {
    color: '#ffffff',
  },
});
