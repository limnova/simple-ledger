import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../../theme/tokens';

export type UiIconName =
  | 'home'
  | 'receipt'
  | 'pie'
  | 'user'
  | 'plus'
  | 'x'
  | 'chevron-left'
  | 'chevron-right'
  | 'arrow-left'
  | 'search'
  | 'sort'
  | 'calendar-day'
  | 'calendar-week'
  | 'calendar-yen'
  | 'eye'
  | 'eye-off'
  | 'backspace'
  | 'download'
  | 'trash'
  | 'info'
  | 'alert'
  | 'pen'
  | 'copy'
  | 'sparkle'
  | 'target'
  | 'book'
  | 'sprout'
  | 'pointer'
  | 'chart'
  | 'trend-up'
  | 'trend-down'
  | 'filter';

export interface UiIconProps {
  name: UiIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

/**
 * UI 单色圆头描边图标（1:1 复用 design/prototype/js/icons.js 路径，viewBox 24×24）
 */
export const UiIcon = React.memo(function UiIconImpl({
  name,
  size = 20,
  color = colors.ink2,
  strokeWidth = 2,
}: UiIconProps) {
  const renderBody = () => {
    switch (name) {
      case 'home':
        return (
          <Path d="M4.5 10.8 12 4.2l7.5 6.6v8.2a1.8 1.8 0 0 1-1.8 1.8h-3.4v-5.6h-4.6v5.6H6.3a1.8 1.8 0 0 1-1.8-1.8Z" />
        );
      case 'receipt':
        return (
          <>
            <Path d="M6 3.5h12v17l-2-1.6-2 1.6-2-1.6-2 1.6-2-1.6-2 1.6Z" />
            <Path d="M9.2 8.5h5.6M9.2 12.2h5.6" />
          </>
        );
      case 'pie':
        return (
          <>
            <Path d="M12 3.2a8.8 8.8 0 1 0 8.8 8.8H12Z" />
            <Path d="M15 3.6a8.8 8.8 0 0 1 5.4 5.4H15Z" />
          </>
        );
      case 'user':
        return (
          <>
            <Circle cx={12} cy={8} r={3.6} />
            <Path d="M5 20c1.3-3.4 3.9-5 7-5s5.7 1.6 7 5" />
          </>
        );
      case 'plus':
        return <Path d="M5.5 12h13M12 5.5v13" />;
      case 'x':
        return <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />;
      case 'chevron-left':
        return <Path d="M14.5 5.5 8 12l6.5 6.5" />;
      case 'chevron-right':
        return <Path d="M9.5 5.5 16 12l-6.5 6.5" />;
      case 'arrow-left':
        return <Path d="M19 12H5.5M11 5.5 4.5 12l6.5 6.5" />;
      case 'search':
        return (
          <>
            <Circle cx={10.8} cy={10.8} r={6.3} />
            <Path d="M19.5 19.5l-4.2-4.2" />
          </>
        );
      case 'sort':
        return (
          <Path d="M7.5 4.5v15m0 0-3.2-3.2M7.5 19.5l3.2-3.2M16.5 19.5v-15m0 0-3.2 3.2M16.5 4.5l3.2 3.2" />
        );
      case 'calendar-day':
        return (
          <>
            <Rect x={3.5} y={5} width={17} height={15.5} rx={2.5} />
            <Path d="M8 3v4M16 3v4M3.5 10h17" />
            <Circle cx={12} cy={15} r={1.4} fill={color} stroke="none" />
          </>
        );
      case 'calendar-week':
        return (
          <>
            <Rect x={3.5} y={5} width={17} height={15.5} rx={2.5} />
            <Path d="M8 3v4M16 3v4M3.5 10h17M7.5 14.5h9M7.5 17.5h5.5" />
          </>
        );
      case 'calendar-yen':
        return (
          <>
            <Rect x={3.5} y={5} width={17} height={15.5} rx={2.5} />
            <Path d="M8 3v4M16 3v4M3.5 10h17M9.5 13l2.5 3 2.5-3M12 16v3M10 17.5h4" />
          </>
        );
      case 'eye':
        return (
          <>
            <Path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" />
            <Circle cx={12} cy={12} r={2.8} />
          </>
        );
      case 'eye-off':
        return (
          <>
            <Path d="M4 4.5l16 15M9.9 5.2A9.8 9.8 0 0 1 12 5c6 0 9.5 7 9.5 7a17.6 17.6 0 0 1-3.3 3.9M6.1 6.9A17 17 0 0 0 2.5 12S6 19 12 19a9.5 9.5 0 0 0 4-.9" />
            <Path d="M9.5 9.8a3 3 0 0 0 4.2 4.3" />
          </>
        );
      case 'backspace':
        return (
          <>
            <Path d="M9.3 5.5H19a1.8 1.8 0 0 1 1.8 1.8v9.4a1.8 1.8 0 0 1-1.8 1.8H9.3L3 12Z" />
            <Path d="m12 9.5 5 5M17 9.5l-5 5" />
          </>
        );
      case 'download':
        return (
          <Path d="M12 3.5v11M7.5 10.5l4.5 4.5 4.5-4.5M4.5 16.5v2.5a1.8 1.8 0 0 0 1.8 1.8h11.4a1.8 1.8 0 0 0 1.8-1.8v-2.5" />
        );
      case 'trash':
        return (
          <Path d="M4.5 6.5h15M9.5 6V4.8a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5V6M6.5 6.5l.8 12.6a1.8 1.8 0 0 0 1.8 1.7h5.8a1.8 1.8 0 0 0 1.8-1.7l.8-12.6M10 10.5v6M14 10.5v6" />
        );
      case 'info':
        return (
          <>
            <Circle cx={12} cy={12} r={8.8} />
            <Path d="M12 11v5.5" />
            <Circle cx={12} cy={7.8} r={1.1} fill={color} stroke="none" />
          </>
        );
      case 'alert':
        return (
          <>
            <Path d="M12 3.5 21.5 20h-19Z" />
            <Path d="M12 9.5v4.5" />
            <Circle cx={12} cy={17} r={1} fill={color} stroke="none" />
          </>
        );
      case 'pen':
        return (
          <>
            <Path d="m14.5 5.5 4 4L8 20l-4.6 1L4.5 16.4Z" />
            <Path d="m12.5 7.5 4 4" />
          </>
        );
      case 'copy':
        return (
          <>
            <Rect x={8.5} y={8.5} width={12} height={12} rx={2} />
            <Path d="M15.5 5.5v-1a1.8 1.8 0 0 0-1.8-1.8H5.3a1.8 1.8 0 0 0-1.8 1.8v8.4a1.8 1.8 0 0 0 1.8 1.8h1" />
          </>
        );
      case 'sparkle':
        return (
          <Path d="M12 4.5 13.8 10 19.5 12l-5.7 2L12 19.5 10.2 14 4.5 12l5.7-2Z" />
        );
      case 'target':
        return (
          <>
            <Circle cx={12} cy={12} r={8.8} />
            <Circle cx={12} cy={12} r={4.6} />
            <Circle cx={12} cy={12} r={1} fill={color} stroke="none" />
          </>
        );
      case 'book':
        return (
          <>
            <Path d="M5 4.5h11a2.5 2.5 0 0 1 2.5 2.5v13H7.5A2.5 2.5 0 0 1 5 17.5Z" />
            <Path d="M5 17.5A2.5 2.5 0 0 1 7.5 15h11" />
          </>
        );
      case 'sprout':
        return (
          <>
            <Path d="M12 20.5v-8" />
            <Path d="M12 12.5C12 8.5 9 6.5 4.5 6.5c0 4.5 3 6 7.5 6Z" />
            <Path d="M12 10.5c0-3.2 2.4-4.8 6-4.8 0 3.6-2.4 4.8-6 4.8" />
          </>
        );
      case 'pointer':
        return (
          <>
            <Path d="m9 9 5 11.5 1.7-5 5-1.7Z" />
            <Path d="M7.2 2.5 8 5.2M5.2 8l-2.7-.8M13.5 4.5 11.7 6.3M6.3 11.7 4.5 13.5" />
          </>
        );
      case 'chart':
        return (
          <>
            <Path d="M4 4v16h16" />
            <Path d="M8.5 16v-4M13 16V7.5M17.5 16v-6" />
          </>
        );
      case 'trend-up':
        return (
          <>
            <Path d="m4 16.5 5.5-5.5 3.5 3.5 7-7.5" />
            <Path d="M15 7h5v5" />
          </>
        );
      case 'trend-down':
        return (
          <>
            <Path d="m4 7.5 5.5 5.5 3.5-3.5 7 7.5" />
            <Path d="M15 17h5v-5" />
          </>
        );
      case 'filter':
        return <Path d="M4 6h16M7 12h10M10 18h4" />;
    }
  };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round">
      {renderBody()}
    </Svg>
  );
});
