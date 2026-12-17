import React from 'react';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';
import { colors } from '../../theme/tokens';

export type EmptyArtVariant = 'ledger' | 'chart' | 'category';

export interface EmptyArtProps {
  size?: number;
  variant?: EmptyArtVariant;
}

const CHART_ELEMENTS = (
  <>
    <Circle cx={60} cy={60} r={42} fill="#f7efe5" />
    <Ellipse cx={60} cy={95} rx={30} ry={4.5} fill="#e8ded0" opacity={0.65} />
    <Rect
      x={24}
      y={32}
      width={72}
      height={54}
      rx={10}
      fill="#fffdf9"
      stroke={colors.coral}
      strokeWidth={2.2}
    />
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
    <Rect x={37} y={64} width={10} height={14} rx={3} fill="#c6ece5" />
    <Rect x={55} y={54} width={10} height={24} rx={3} fill="#ffd9c4" />
    <Rect x={73} y={60} width={10} height={18} rx={3} fill="#c6ece5" />
    <Path
      d="M42 58 L60 46 L78 52"
      stroke={colors.expense}
      strokeWidth={2.2}
      strokeDasharray="4 4"
    />
    <Circle
      cx={42}
      cy={58}
      r={3}
      fill="#fffdf9"
      stroke={colors.expense}
      strokeWidth={2}
    />
    <Circle
      cx={60}
      cy={46}
      r={3.4}
      fill="#ffd9c4"
      stroke={colors.coral}
      strokeWidth={2}
    />
    <Circle
      cx={78}
      cy={52}
      r={3}
      fill="#fffdf9"
      stroke={colors.expense}
      strokeWidth={2}
    />
    <Path d="M96 27v6M93 30h6" stroke={colors.peach2} strokeWidth={2} />
    <Circle cx={22} cy={42} r={2.2} fill="#f8c6a6" />
  </>
);

const CATEGORY_ELEMENTS = (
  <>
    <Circle cx={60} cy={60} r={42} fill="#f7efe5" />
    <Ellipse cx={60} cy={96} rx={26} ry={4} fill="#e8ded0" opacity={0.65} />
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
    <Circle
      cx={60}
      cy={58}
      r={32.5}
      stroke={colors.coral}
      strokeWidth={1.8}
      strokeDasharray="6 6"
      opacity={0.55}
    />
    <Path
      d="M54.5 52 L60 58.2 L65.5 52 M60 58.2 V66 M55.8 61 H64.2 M55.8 64.2 H64.2"
      stroke={colors.coral}
      strokeWidth={2.3}
    />
    <Path d="M93 30v6M90 33h6" stroke={colors.peach2} strokeWidth={2} />
    <Circle cx={27} cy={74} r={2.4} fill="#c6ece5" />
  </>
);

const LEDGER_ELEMENTS = (
  <>
    <Circle cx={60} cy={60} r={43} fill="#fae9da" />
    <Ellipse cx={58} cy={97} rx={30} ry={4.5} fill="#e8d6c5" opacity={0.75} />
    <Path
      d="M34 26 H80 A5 5 0 0 1 85 31 V87 L79 82.5 L73 87 L67 82.5 L61 87 L55 82.5 L49 87 L43 82.5 L37 87 L31 82.5 V31 A5 5 0 0 1 36 26 Z"
      fill="#fffdf9"
      stroke={colors.coral}
      strokeWidth={2.3}
    />
    <Path
      d="M67 26 H76 V39 L71.5 35.8 L67 39 Z"
      fill={colors.peach1}
      stroke={colors.coral}
      strokeWidth={1.8}
    />
    <Circle
      cx={42}
      cy={43}
      r={3.2}
      fill="#c6ece5"
      stroke={colors.expense}
      strokeWidth={1.6}
    />
    <Line
      x1={50}
      y1={43}
      x2={61}
      y2={43}
      stroke={colors.coral}
      strokeWidth={2}
      opacity={0.5}
    />
    <Circle
      cx={42}
      cy={56}
      r={3.2}
      fill="#ffd9c4"
      stroke={colors.coral}
      strokeWidth={1.6}
    />
    <Line x1={50} y1={56} x2={72} y2={56} stroke={colors.line3} strokeWidth={2} />
    <Line
      x1={38}
      y1={69}
      x2={75}
      y2={69}
      stroke="#e6dfd3"
      strokeWidth={1.8}
      strokeDasharray="3 4"
    />
    <Path
      d="M74 68 L91 51 A3.5 3.5 0 0 1 96 56 L79 73 L71 76 Z"
      fill="#ffd9c4"
      stroke={colors.coral}
      strokeWidth={2.2}
    />
    <Path d="M87.5 54.5 L92.5 59.5" stroke={colors.coral} strokeWidth={2} />
    <Path d="M71 76 L73.2 71.2 L75.8 73.8 Z" fill={colors.coral} />
    <Path d="M23 44v6M20 47h6" stroke={colors.peach2} strokeWidth={2} />
    <Circle
      cx={95}
      cy={37}
      r={2.4}
      fill="#fffdf9"
      stroke={colors.peach2}
      strokeWidth={1.8}
    />
  </>
);

const ART_BY_VARIANT: Record<EmptyArtVariant, React.ReactNode> = {
  chart: CHART_ELEMENTS,
  category: CATEGORY_ELEMENTS,
  ledger: LEDGER_ELEMENTS,
};

/**
 * 简账定制手绘空状态插画（静态 SVG 子树提升至模块级，零重复分配）
 */
function EmptyArtInner({ size = 104, variant = 'ledger' }: EmptyArtProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round">
      {ART_BY_VARIANT[variant]}
    </Svg>
  );
}

export const EmptyArt = React.memo(EmptyArtInner);
EmptyArt.displayName = 'EmptyArt';
