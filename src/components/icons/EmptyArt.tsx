import React from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

export interface EmptyArtProps {
  size?: number;
}

/**
 * 空状态插画 · 纸飞机与云（1:1 复用 design/prototype/js/icons.js）
 */
export const EmptyArt = React.memo(function EmptyArt({ size = 120 }: EmptyArtProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round">
      <Circle cx={60} cy={62} r={42} fill="#ffe4d1" />
      <Ellipse cx={38} cy={84} rx={16} ry={5.5} fill="#fff" opacity={0.85} />
      <Ellipse cx={76} cy={90} rx={20} ry={6} fill="#fff" opacity={0.7} />
      <Ellipse cx={82} cy={40} rx={11} ry={4} fill="#fff" opacity={0.8} />
      <Path
        d="M26 62 92 34 66 86l-8.5-17.5Z"
        fill="#ffd9c4"
        stroke="#e2653a"
        strokeWidth={2.6}
      />
      <Path d="M57.5 68.5 92 34" stroke="#e2653a" strokeWidth={2.4} />
      <Path
        d="M57.5 68.5v13l7-6.5"
        fill="#ffc4a3"
        stroke="#e2653a"
        strokeWidth={2.4}
      />
      <Path
        d="M30 44c3-2.5 6.5-2.5 9 0M88 60c2.5-2 5.5-2 8 0"
        stroke="#f0a184"
        strokeWidth={2.2}
      />
    </Svg>
  );
});
