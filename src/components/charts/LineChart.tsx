import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { useLedgerStore } from '../../store/useLedgerStore';
import { colors } from '../../theme/tokens';
import { fmtShort } from '../../utils/format';
import { MASK_TEXT } from '../../utils/ledger';
import { MoneyText } from '../ui/MoneyText';

export interface LineChartProps {
  /** 金额数组（单位：分） */
  values: number[];
  /** X 轴日期标签 */
  labels: string[];
  /** 线条与填充主色（支出青绿 / 收入红橙） */
  color: string;
  /** 气泡文案前缀（如 "支出" / "收入"） */
  word: string;
  /** 默认选中点索引 */
  initialIndex?: number;
  /** 日均金额（单位：分，>0 时绘制日均虚线） */
  avg?: number;
  /** 唯一渐变 ID 前缀 */
  idPrefix?: string;
}

const CHART_HEIGHT = 184;
const PAD_L = 12;
const PAD_R = 12;
const PAD_T = 30;
const PAD_B = 26;

/**
 * 通用折线面积图（SPEC §4：按容器实宽渲染 viewBox，带日均虚线、触摸引导线与气泡）
 */
export function LineChart({
  values,
  labels,
  color,
  word,
  initialIndex = 0,
  avg = 0,
  idPrefix = 'lc',
}: LineChartProps) {
  const privacy = useLedgerStore(s => s.privacy);
  const [width, setWidth] = useState(320);
  const [selectedIdx, setSelectedIdx] = useState(initialIndex);
  const [tipWidth, setTipWidth] = useState(96);

  const n = values.length;

  useEffect(() => {
    const clamped = Math.max(0, Math.min(Math.max(n - 1, 0), initialIndex));
    setSelectedIdx(clamped);
  }, [initialIndex, n]);

  const W = Math.max(260, Math.round(width));
  const H = CHART_HEIGHT;
  const iw = W - PAD_L - PAD_R;
  const ih = H - PAD_T - PAD_B;
  const step = iw / Math.max(n - 1, 1);

  const { maxVal, points, linePath, areaPath, axisIndices } = useMemo(() => {
    const mv = Math.max(...values, 1);
    const pts = values.map((v, i) => ({
      x: PAD_L + i * step,
      y: PAD_T + ih - (v / mv) * ih,
    }));
    const lp = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const ap =
      pts.length > 0
        ? `${lp} L${(PAD_L + iw).toFixed(1)} ${(PAD_T + ih).toFixed(1)} L${PAD_L} ${(PAD_T + ih).toFixed(1)} Z`
        : '';

    const idxList: number[] = [];
    const maxTicks = n <= 7 ? n : Math.min(7, Math.max(4, Math.floor(iw / 46)));
    const every = Math.max(Math.ceil((n - 1) / Math.max(maxTicks - 1, 1)), 1);
    for (let i = 0; i < n; i += every) {
      idxList.push(i);
    }
    if (n > 1) {
      const last = idxList[idxList.length - 1];
      if (last !== n - 1) {
        if (n - 1 - last < Math.ceil(every * 0.6)) {
          idxList[idxList.length - 1] = n - 1;
        } else {
          idxList.push(n - 1);
        }
      }
    }
    return {
      maxVal: mv,
      points: pts,
      linePath: lp,
      areaPath: ap,
      axisIndices: idxList,
    };
  }, [ih, iw, n, step, values]);

  const safeIdx = Math.max(0, Math.min(Math.max(n - 1, 0), selectedIdx));
  const activePt = points[safeIdx] ?? { x: PAD_L, y: PAD_T + ih };

  const selectAtX = (xPos: number) => {
    if (n <= 1) {
      setSelectedIdx(0);
      return;
    }
    const idx = Math.round((xPos - PAD_L) / step);
    const clamped = Math.max(0, Math.min(n - 1, idx));
    setSelectedIdx(clamped);
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-6, 6])
    .failOffsetY([-12, 12])
    .runOnJS(true)
    .onBegin(e => selectAtX(e.x))
    .onUpdate(e => selectAtX(e.x));

  const tapGesture = Gesture.Tap()
    .runOnJS(true)
    .onEnd(e => selectAtX(e.x));

  const composed = Gesture.Race(panGesture, tapGesture);

  const avgY = PAD_T + ih - (Math.min(avg, maxVal) / maxVal) * ih;
  const avgLabelY = Math.max(PAD_T + 12, avgY - 5);
  const avgText = `日均 ${privacy ? MASK_TEXT : fmtShort(Math.round(avg))}`;

  // 计算气泡水平位置，自动防左右溢出
  const rawLeft = activePt.x - tipWidth / 2;
  const tipLeft = Math.max(0, Math.min(W - tipWidth, rawLeft));
  const tipTop = Math.max(0, activePt.y - 36);
  const arrowOffset = Math.max(
    10,
    Math.min(tipWidth - 10, activePt.x - tipLeft),
  );

  const handleLayout = (e: LayoutChangeEvent) => {
    const nextW = e.nativeEvent.layout.width;
    if (nextW > 0 && Math.abs(nextW - width) > 1) {
      setWidth(nextW);
    }
  };

  if (n === 0) {
    return null;
  }

  return (
    <View style={styles.container} onLayout={handleLayout}>
      <GestureDetector gesture={composed}>
        <View style={styles.svgWrap}>
          <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            <Defs>
              <LinearGradient id={`${idPrefix}-grad`} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={color} stopOpacity={0.22} />
                <Stop offset="1" stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>

            {[0.25, 0.55, 0.85].map(f => (
              <Line
                key={f}
                x1={PAD_L}
                x2={W - PAD_R}
                y1={PAD_T + ih * f}
                y2={PAD_T + ih * f}
                stroke="#eceae4"
                strokeWidth={1}
                strokeDasharray="3 4"
              />
            ))}

            {avg > 0 ? (
              <>
                <Line
                  x1={PAD_L}
                  x2={W - PAD_R}
                  y1={avgY}
                  y2={avgY}
                  stroke={color}
                  strokeOpacity={0.45}
                  strokeWidth={1}
                  strokeDasharray="5 4"
                />
                <SvgText
                  x={W - PAD_R}
                  y={avgLabelY}
                  fontSize={11.5}
                  fill={color}
                  fillOpacity={0.85}
                  textAnchor="end"
                  fontFamily="BarlowSemiCondensed-SemiBold">
                  {avgText}
                </SvgText>
              </>
            ) : null}

            {areaPath ? <Path d={areaPath} fill={`url(#${idPrefix}-grad)`} /> : null}
            {linePath ? (
              <Path
                d={linePath}
                fill="none"
                stroke={color}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}

            <Line
              x1={activePt.x}
              x2={activePt.x}
              y1={PAD_T - 8}
              y2={PAD_T + ih}
              stroke="#c9c4b8"
              strokeWidth={1}
            />
            <Circle
              cx={activePt.x}
              cy={activePt.y}
              r={4.5}
              fill={color}
              stroke="#ffffff"
              strokeWidth={2}
            />

            {axisIndices.map(i => {
              const anchor = i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle';
              return (
                <SvgText
                  key={i}
                  x={points[i]?.x ?? 0}
                  y={H - 5}
                  fontSize={11.5}
                  fill={colors.ink3}
                  textAnchor={anchor}
                  fontFamily="BarlowSemiCondensed-Regular">
                  {labels[i] ?? ''}
                </SvgText>
              );
            })}
          </Svg>

          {/* 悬浮气泡 */}
          <View
            pointerEvents="none"
            onLayout={e => {
              const tw = e.nativeEvent.layout.width;
              if (tw > 0 && Math.abs(tw - tipWidth) > 1) {
                setTipWidth(tw);
              }
            }}
            style={[styles.tooltip, { left: tipLeft, top: tipTop }]}>
            <View style={[styles.tipDot, { backgroundColor: color }]} />
            <Text style={styles.tipLabel}>
              {labels[safeIdx]} {word}{' '}
            </Text>
            <MoneyText
              cents={values[safeIdx] ?? 0}
              style={styles.tipValue}
              maskVariant="light"
              maskColor="#ffffff"
              maskDotSize={4}
            />
            <View
              style={[
                styles.tipArrow,
                { left: arrowOffset - 4 },
              ]}
            />
          </View>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: CHART_HEIGHT,
    marginTop: 12,
    position: 'relative',
  },
  svgWrap: {
    width: '100%',
    height: CHART_HEIGHT,
  },
  tooltip: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.ink,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  tipLabel: {
    color: '#ffffff',
    fontSize: 12,
    lineHeight: 16,
  },
  tipValue: {
    color: '#ffffff',
    fontSize: 12,
    lineHeight: 16,
  },
  tipArrow: {
    position: 'absolute',
    bottom: -4,
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 4,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.ink,
  },
});
