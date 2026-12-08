import React from 'react';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';

export type EmptyArtVariant = 'ledger' | 'chart' | 'category';

export interface EmptyArtProps {
  size?: number;
  variant?: EmptyArtVariant;
}

/**
 * 简账定制手绘空状态插画（暖奶油纸感 + 珊瑚描边 + 柔粉彩/青绿点缀）
 * - ledger: 空白手账小票本 + 珊瑚短铅笔（用于流水页空列表）
 * - chart: 柔和柱状与虚线走势卡（用于首页/报表趋势空态）
 * - category: 静谧环图与暖光圆托（用于分类排行与占比空态）
 */
export const EmptyArt = React.memo(function EmptyArtImpl({
  size = 104,
  variant = 'ledger',
}: EmptyArtProps) {
  if (variant === 'chart') {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round">
        {/* 柔和暖杏背景光晕 */}
        <Circle cx={60} cy={60} r={42} fill="#f7efe5" />
        <Ellipse cx={60} cy={95} rx={30} ry={4.5} fill="#e8ded0" opacity={0.65} />

        {/* 图表卡片主体 */}
        <Rect
          x={24}
          y={32}
          width={72}
          height={54}
          rx={10}
          fill="#fffdf9"
          stroke="#e2653a"
          strokeWidth={2.2}
        />

        {/* 内部浅参考虚线 */}
        <Line
          x1={34}
          y1={48}
          x2={86}
          y2={48}
          stroke="#eadfd2"
          strokeWidth={1.6}
          strokeDasharray="3 4"
        />
        <Line
          x1={34}
          y1={62}
          x2={86}
          y2={62}
          stroke="#eadfd2"
          strokeWidth={1.6}
          strokeDasharray="3 4"
        />

        {/* 三根柔和迷你柱 */}
        <Rect x={37} y={64} width={10} height={14} rx={3} fill="#c6ece5" />
        <Rect x={55} y={54} width={10} height={24} rx={3} fill="#ffd9c4" />
        <Rect x={73} y={60} width={10} height={18} rx={3} fill="#c6ece5" />

        {/* 柔和趋势折线与节点 */}
        <Path
          d="M42 58 L60 46 L78 52"
          stroke="#16a394"
          strokeWidth={2.2}
          strokeDasharray="4 4"
        />
        <Circle cx={42} cy={58} r={3} fill="#fffdf9" stroke="#16a394" strokeWidth={2} />
        <Circle cx={60} cy={46} r={3.4} fill="#ffd9c4" stroke="#e2653a" strokeWidth={2} />
        <Circle cx={78} cy={52} r={3} fill="#fffdf9" stroke="#16a394" strokeWidth={2} />

        {/* 装饰星点 */}
        <Path d="M96 27v6M93 30h6" stroke="#f08150" strokeWidth={2} />
        <Circle cx={22} cy={42} r={2.2} fill="#f8c6a6" />
      </Svg>
    );
  }

  if (variant === 'category') {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round">
        {/* 暖杏光环背景 */}
        <Circle cx={60} cy={60} r={42} fill="#f7efe5" />
        <Ellipse cx={60} cy={96} rx={26} ry={4} fill="#e8ded0" opacity={0.65} />

        {/* 柔和待填充环图 */}
        <Circle
          cx={60}
          cy={58}
          r={27}
          fill="#fffdf9"
          stroke="#efe5d8"
          strokeWidth={11}
        />
        <Path
          d="M60 31 A27 27 0 0 1 85.5 49"
          stroke="#ffd9c4"
          strokeWidth={11}
          strokeLinecap="round"
        />
        <Path
          d="M84.8 68.5 A27 27 0 0 1 60 85"
          stroke="#c6ece5"
          strokeWidth={11}
          strokeLinecap="round"
        />

        {/* 外轮廓轻手绘描边 */}
        <Circle
          cx={60}
          cy={58}
          r={32.5}
          stroke="#e2653a"
          strokeWidth={1.8}
          strokeDasharray="6 6"
          opacity={0.55}
        />

        {/* 中心极简 ¥ 小嫩芽符号 */}
        <Path
          d="M54.5 52 L60 58.2 L65.5 52 M60 58.2 V66 M55.8 61 H64.2 M55.8 64.2 H64.2"
          stroke="#e2653a"
          strokeWidth={2.3}
        />

        {/* 右上小装饰星芒 */}
        <Path d="M93 30v6M90 33h6" stroke="#f08150" strokeWidth={2} />
        <Circle cx={27} cy={74} r={2.4} fill="#c6ece5" />
      </Svg>
    );
  }

  /* variant === 'ledger'：空白手账小票本 + 短铅笔 */
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round">
      {/* 暖奶油背景圆与地面投影 */}
      <Circle cx={60} cy={60} r={43} fill="#fae9da" />
      <Ellipse cx={58} cy={97} rx={30} ry={4.5} fill="#e8d6c5" opacity={0.75} />

      {/* 锯齿小票账单卡片 */}
      <Path
        d="M34 26 H80 A5 5 0 0 1 85 31 V87 L79 82.5 L73 87 L67 82.5 L61 87 L55 82.5 L49 87 L43 82.5 L37 87 L31 82.5 V31 A5 5 0 0 1 36 26 Z"
        fill="#fffdf9"
        stroke="#e2653a"
        strokeWidth={2.3}
      />

      {/* 小票顶部珊瑚书签条 */}
      <Path d="M67 26 H76 V39 L71.5 35.8 L67 39 Z" fill="#ffb38a" stroke="#e2653a" strokeWidth={1.8} />

      {/* 账本留白横线 */}
      <Circle cx={42} cy={43} r={3.2} fill="#c6ece5" stroke="#16a394" strokeWidth={1.6} />
      <Line x1={50} y1={43} x2={61} y2={43} stroke="#e2653a" strokeWidth={2} opacity={0.5} />

      <Circle cx={42} cy={56} r={3.2} fill="#ffd9c4" stroke="#e2653a" strokeWidth={1.6} />
      <Line x1={50} y1={56} x2={72} y2={56} stroke="#d4cec1" strokeWidth={2} />

      <Line
        x1={38}
        y1={69}
        x2={75}
        y2={69}
        stroke="#e6dfd3"
        strokeWidth={1.8}
        strokeDasharray="3 4"
      />

      {/* 右下倾斜手绘短铅笔 */}
      <Path
        d="M74 68 L91 51 A3.5 3.5 0 0 1 96 56 L79 73 L71 76 Z"
        fill="#ffd9c4"
        stroke="#e2653a"
        strokeWidth={2.2}
      />
      <Path d="M87.5 54.5 L92.5 59.5" stroke="#e2653a" strokeWidth={2} />
      <Path d="M71 76 L73.2 71.2 L75.8 73.8 Z" fill="#e2653a" />

      {/* 轻盈星点 */}
      <Path d="M23 44v6M20 47h6" stroke="#f08150" strokeWidth={2} />
      <Circle cx={95} cy={37} r={2.4} fill="#fffdf9" stroke="#f08150" strokeWidth={1.8} />
    </Svg>
  );
});
