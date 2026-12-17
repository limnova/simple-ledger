export const LINE_CHART_HEIGHT = 184;
export const LINE_PAD_L = 12;
export const LINE_PAD_R = 12;
export const LINE_PAD_T = 30;
export const LINE_PAD_B = 26;

export interface LineChartPoint {
  x: number;
  y: number;
}

export interface LineChartLayout {
  width: number;
  height: number;
  innerWidth: number;
  innerHeight: number;
  step: number;
  maxVal: number;
  points: LineChartPoint[];
  linePath: string;
  areaPath: string;
  axisIndices: number[];
}

export function computeLineChartLayout(
  values: readonly number[],
  containerWidth: number,
  height = LINE_CHART_HEIGHT,
): LineChartLayout {
  const n = values.length;
  const width = Math.max(260, Math.round(containerWidth));
  const innerWidth = width - LINE_PAD_L - LINE_PAD_R;
  const innerHeight = height - LINE_PAD_T - LINE_PAD_B;
  const step = innerWidth / Math.max(n - 1, 1);

  let maxVal = 1;
  for (let i = 0; i < n; i++) {
    if (values[i] > maxVal) {
      maxVal = values[i];
    }
  }

  const points: LineChartPoint[] = new Array(n);
  const pathParts: string[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const x = LINE_PAD_L + i * step;
    const y = LINE_PAD_T + innerHeight - (values[i] / maxVal) * innerHeight;
    points[i] = { x, y };
    pathParts[i] = `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }

  const linePath = pathParts.join(' ');
  const bottomY = (LINE_PAD_T + innerHeight).toFixed(1);
  const areaPath =
    n > 0
      ? `${linePath} L${(LINE_PAD_L + innerWidth).toFixed(1)} ${bottomY} L${LINE_PAD_L} ${bottomY} Z`
      : '';

  const axisIndices: number[] = [];
  const maxTicks =
    n <= 7 ? n : Math.min(7, Math.max(4, Math.floor(innerWidth / 46)));
  const every = Math.max(Math.ceil((n - 1) / Math.max(maxTicks - 1, 1)), 1);
  for (let i = 0; i < n; i += every) {
    axisIndices.push(i);
  }
  if (n > 1) {
    const last = axisIndices[axisIndices.length - 1];
    if (last !== n - 1) {
      if (n - 1 - last < Math.ceil(every * 0.6)) {
        axisIndices[axisIndices.length - 1] = n - 1;
      } else {
        axisIndices.push(n - 1);
      }
    }
  }

  return {
    width,
    height,
    innerWidth,
    innerHeight,
    step,
    maxVal,
    points,
    linePath,
    areaPath,
    axisIndices,
  };
}
