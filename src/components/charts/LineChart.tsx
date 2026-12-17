import React, { useCallback, useId, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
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
import { colors, typography } from '../../theme/tokens';
import { fmtShort } from '../../utils/format';
import { MASK_TEXT } from '../../utils/ledger';
import { ChartTooltip } from './ChartTooltip';
import {
  computeLineChartLayout,
  LINE_CHART_HEIGHT,
  LINE_PAD_L,
  LINE_PAD_R,
  LINE_PAD_T,
  type LineChartLayout,
} from './lineChartLayout';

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

const GRID_FRACTIONS = [0.25, 0.55, 0.85] as const;

interface StaticLayerProps {
  layout: LineChartLayout;
  labels: readonly string[];
  color: string;
  avg: number;
  gradId: string;
}

/**
 * 折线图静态层（网格、日均线、面积、曲线、X 轴标签）
 * 独立 memo，滑动/点选数据点时仅重绘指示线与圆点，避免整张 SVG 反复重建。
 */
const StaticLineLayer = React.memo(function StaticLineLayerInner({
  layout,
  labels,
  color,
  avg,
  gradId,
}: StaticLayerProps) {
  const privacy = useLedgerStore(s => s.privacy);
  const { width, height, innerHeight, maxVal, points, linePath, areaPath, axisIndices } =
    layout;
  const n = points.length;

  const avgY =
    LINE_PAD_T + innerHeight - (Math.min(avg, maxVal) / maxVal) * innerHeight;
  const avgLabelY = Math.max(LINE_PAD_T + 12, avgY - 5);
  const avgText = `日均 ${privacy ? MASK_TEXT : fmtShort(Math.round(avg))}`;

  return (
    <>
      <Defs>
        <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity={0.22} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </LinearGradient>
      </Defs>

      {GRID_FRACTIONS.map(f => (
        <Line
          key={f}
          x1={LINE_PAD_L}
          x2={width - LINE_PAD_R}
          y1={LINE_PAD_T + innerHeight * f}
          y2={LINE_PAD_T + innerHeight * f}
          stroke={colors.line}
          strokeWidth={1}
          strokeDasharray="3 4"
        />
      ))}

      {avg > 0 ? (
        <>
          <Line
            x1={LINE_PAD_L}
            x2={width - LINE_PAD_R}
            y1={avgY}
            y2={avgY}
            stroke={color}
            strokeOpacity={0.45}
            strokeWidth={1}
            strokeDasharray="5 4"
          />
          <SvgText
            x={width - LINE_PAD_R}
            y={avgLabelY}
            fontSize={11.5}
            fill={color}
            fillOpacity={0.85}
            textAnchor="end"
            fontFamily={typography.numFamily.semibold}>
            {avgText}
          </SvgText>
        </>
      ) : null}

      {areaPath ? <Path d={areaPath} fill={`url(#${gradId})`} /> : null}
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

      {axisIndices.map(i => {
        const anchor = i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle';
        return (
          <SvgText
            key={i}
            x={points[i]?.x ?? 0}
            y={height - 5}
            fontSize={11.5}
            fill={colors.ink3}
            textAnchor={anchor}
            fontFamily={typography.numFamily.regular}>
            {labels[i] ?? ''}
          </SvgText>
        );
      })}
    </>
  );
});

/**
 * 通用折线面积图（SPEC §4：按容器实宽渲染 viewBox，带日均虚线、触摸引导线与气泡）
 */
function LineChartInner({
  values,
  labels,
  color,
  word,
  initialIndex = 0,
  avg = 0,
  idPrefix,
}: LineChartProps) {
  const autoId = useId();
  const gradId = `${idPrefix ?? autoId}-grad`;
  const [width, setWidth] = useState(320);
  const [tipWidth, setTipWidth] = useState(96);

  const n = values.length;
  const clampedInitial = Math.max(0, Math.min(Math.max(n - 1, 0), initialIndex));
  const [selection, setSelection] = useState({
    key: `${initialIndex}:${n}`,
    idx: clampedInitial,
  });

  const currentKey = `${initialIndex}:${n}`;
  const selectedIdx =
    selection.key === currentKey ? selection.idx : clampedInitial;

  const layout = useMemo(
    () => computeLineChartLayout(values, width, LINE_CHART_HEIGHT),
    [values, width],
  );

  const safeIdx = Math.max(0, Math.min(Math.max(n - 1, 0), selectedIdx));
  const activePt = layout.points[safeIdx] ?? {
    x: LINE_PAD_L,
    y: LINE_PAD_T + layout.innerHeight,
  };

  const selectMetaRef = useRef({ n, step: layout.step, currentKey });
  selectMetaRef.current = { n, step: layout.step, currentKey };

  const selectAtX = useCallback((xPos: number) => {
    const { n: len, step, currentKey: key } = selectMetaRef.current;
    const clamped =
      len <= 1
        ? 0
        : Math.max(0, Math.min(len - 1, Math.round((xPos - LINE_PAD_L) / step)));
    setSelection(prev =>
      prev.key === key && prev.idx === clamped ? prev : { key, idx: clamped },
    );
  }, []);

  const composed = useMemo(() => {
    const panGesture = Gesture.Pan()
      .activeOffsetX([-6, 6])
      .failOffsetY([-12, 12])
      .runOnJS(true)
      .onBegin(e => selectAtX(e.x))
      .onUpdate(e => selectAtX(e.x));

    const tapGesture = Gesture.Tap()
      .runOnJS(true)
      .onEnd(e => selectAtX(e.x));

    return Gesture.Race(panGesture, tapGesture);
  }, [selectAtX]);

  const handleLayout = useCallback((e: LayoutChangeEvent) => {
    const nextW = e.nativeEvent.layout.width;
    if (nextW > 0) {
      setWidth(prev => (Math.abs(nextW - prev) > 1 ? nextW : prev));
    }
  }, []);

  const handleTipLayout = useCallback((e: LayoutChangeEvent) => {
    const tw = e.nativeEvent.layout.width;
    if (tw > 0) {
      setTipWidth(prev => (Math.abs(tw - prev) > 1 ? tw : prev));
    }
  }, []);

  if (n === 0) {
    return null;
  }

  const tipLeft = Math.max(
    0,
    Math.min(layout.width - tipWidth, activePt.x - tipWidth / 2),
  );
  const tipTop = Math.max(0, activePt.y - 36);
  const arrowOffset = Math.max(
    10,
    Math.min(tipWidth - 10, activePt.x - tipLeft),
  );

  return (
    <View style={styles.container} onLayout={handleLayout}>
      <GestureDetector gesture={composed}>
        <View style={styles.svgWrap}>
          <Svg
            width={layout.width}
            height={layout.height}
            viewBox={`0 0 ${layout.width} ${layout.height}`}>
            <StaticLineLayer
              layout={layout}
              labels={labels}
              color={color}
              avg={avg}
              gradId={gradId}
            />

            <Line
              x1={activePt.x}
              x2={activePt.x}
              y1={LINE_PAD_T - 8}
              y2={LINE_PAD_T + layout.innerHeight}
              stroke={colors.line3}
              strokeWidth={1}
            />
            <Circle
              cx={activePt.x}
              cy={activePt.y}
              r={4.5}
              fill={color}
              stroke={colors.card}
              strokeWidth={2}
            />
          </Svg>

          <ChartTooltip
            left={tipLeft}
            top={tipTop}
            dotColor={color}
            label={`${labels[safeIdx] ?? ''} ${word} `}
            cents={values[safeIdx] ?? 0}
            arrowOffset={arrowOffset}
            onLayout={handleTipLayout}
          />
        </View>
      </GestureDetector>
    </View>
  );
}

export const LineChart = React.memo(LineChartInner);
LineChart.displayName = 'LineChart';

const styles = StyleSheet.create({
  container: {
    height: LINE_CHART_HEIGHT,
    marginTop: 12,
    position: 'relative',
  },
  svgWrap: {
    width: '100%',
    height: LINE_CHART_HEIGHT,
  },
});
