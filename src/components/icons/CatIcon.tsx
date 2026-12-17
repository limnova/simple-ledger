import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export const categoryIconLabels = {
  food: '餐饮',
  delivery: '外卖配送',
  coffee: '咖啡',
  paw: '宠物',
  shirt: '衣物',
  bag: '购物',
  car: '汽车',
  train: '地铁',
  travel: '旅行',
  house: '居家',
  gamepad: '游戏',
  medical: '医疗',
  book: '教育',
  gift: '礼物',
  parcel: '包裹',
  briefcase: '工作',
  medal: '奖章',
  invest: '投资',
  clock: '时钟',
  'wallet-plus': '入账',
  target: '目标',
  pie: '饼图',
  manual: '手账',
  export: '导出',
  gear: '设置',
  calendar: '日历',
  week: '周历',
  yen: '月历',
  wallet: '钱包',
  backup: '备份',
} as const;

export type CatIconKey = keyof typeof categoryIconLabels;
export const CAT_ICON_KEYS = Object.keys(categoryIconLabels) as CatIconKey[];

export interface CatIconProps {
  name: string;
  color: string;
  fill: string;
  size?: number;
}

/**
 * 分类双色手绘图标（1:1 复用 design/prototype/js/icons.js 路径，viewBox 48×48）
 * 规范：渲染尺寸 <= 24px 时自动隐藏白色高光线 (.hl)，避免糊成噪点
 */
function CatIconInner({
  name,
  color: s,
  fill: f,
  size = 32,
}: CatIconProps) {
  const showHighlight = size > 24;

  const renderBody = () => {
    switch (name as CatIconKey) {
      case 'delivery':
        return (
          <G stroke={s} strokeWidth={2.4}>
            <Path
              d="M5 18h25v17H5zM30 23h7l6 7v5H30zM5 18v-5a3 3 0 0 1 3-3h19a3 3 0 0 1 3 3v5Z"
              fill={f}
            />
            <Path
              d="M16 35a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM40 35a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z"
              fill="#fff"
            />
            <Path d="M12 24h10m-3-3 3 3-3 3" />
            {showHighlight ? <Path d="M10 14h7" stroke="#fff" /> : null}
          </G>
        );
      case 'coffee':
        return (
          <G stroke={s} strokeWidth={2.4}>
            <Path d="M33 19h4a6 6 0 0 1 0 12h-6M8 39h29M15 11c-3-3 3-4 0-7m9 7c-3-3 3-4 0-7" />
            <Path d="M7 16h27v7a13.5 13.5 0 0 1-27 0Z" fill={f} />
            {showHighlight ? <Path d="M12 22q0 6 5 8" stroke="#fff" /> : null}
          </G>
        );
      case 'paw':
        return (
          <G stroke={s} strokeWidth={2.4}>
            <Path
              d="M24 21c-6 0-15 10-13 15s8 2 13 2 11 3 13-2-7-15-13-15ZM21 11a3.5 5 0 1 1-7 0 3.5 5 0 1 1 7 0ZM34 11a3.5 5 0 1 1-7 0 3.5 5 0 1 1 7 0ZM12 21a3.5 4.5 0 1 1-7 0 3.5 4.5 0 1 1 7 0ZM43 21a3.5 4.5 0 1 1-7 0 3.5 4.5 0 1 1 7 0Z"
              fill={f}
            />
            {showHighlight ? <Path d="M17 33q1-4 5-6" stroke="#fff" /> : null}
          </G>
        );
      case 'train':
        return (
          <G stroke={s} strokeWidth={2.4}>
            <Path
              d="M10 14Q10 6 18 6h12q8 0 8 8v16q0 6-6 6H16q-6 0-6-6Z"
              fill={f}
            />
            <Path d="M14 14h20v10H14Z" fill="#fff" />
            <Path d="M16 30h2m12 0h2M18 36l-5 6m17-6 5 6M24 14v10" />
            {showHighlight ? <Path d="M20 10h8" stroke="#fff" /> : null}
          </G>
        );
      case 'shirt':
        return (
          <G stroke={s} strokeWidth={2.4}>
            <Path
              d="M17 8a7 7 0 0 0 14 0l6 2 7 11-7 4-2-3v17H13V22l-2 3-7-4 7-11Z"
              fill={f}
            />
            <Path d="M25 21h6v4l-3 2-3-2Z" fill="#fff" />
            {showHighlight ? <Path d="M17 21v8" stroke="#fff" /> : null}
          </G>
        );
      case 'travel':
        return (
          <G stroke={s} strokeWidth={2.4}>
            <Path d="M19 14V8q0-3 3-3h4q3 0 3 3v6M16 38v4m16-4v4" />
            <Path
              d="M9 19q0-5 5-5h20q5 0 5 5v15q0 5-5 5H14q-5 0-5-5Z"
              fill={f}
            />
            <Path d="M17 14v25m14-25v25" />
            {showHighlight ? <Path d="M22 19v6" stroke="#fff" /> : null}
          </G>
        );
      case 'backup':
        return (
          <G stroke={s} strokeWidth={2.4}>
            <Path
              d="M14 36a10 10 0 0 1-1-20 12 12 0 0 1 23 3 8.6 8.6 0 0 1-1 17Z"
              fill={f}
            />
            <Path d="M24 30V18m-6 6 6-6 6 6" />
            {showHighlight ? <Path d="M9 26q0-4 4-5" stroke="#fff" /> : null}
          </G>
        );
      case 'food':
        return (
          <>
            <Path
              d="M17.5 6.5c-1.6 2 1.6 3.4 0 5.4"
              fill="none"
              stroke={s}
              strokeWidth={2.2}
              opacity={0.65}
            />
            <Path
              d="M27 5c-1.6 2 1.6 3.4 0 5.4"
              fill="none"
              stroke={s}
              strokeWidth={2.2}
              opacity={0.65}
            />
            <Path
              d="M7 19.5h34c-.3 9.5-7 16.5-17 16.5S7.3 29 7 19.5Z"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            {showHighlight ? (
              <Path
                d="M12.5 24c.8 3.8 3.4 6.8 6.8 8.2"
                fill="none"
                stroke="#fff"
                strokeWidth={2.4}
                opacity={0.9}
              />
            ) : null}
            <Path
              d="M19 36.5 18 40h12l-1-3.5"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
          </>
        );
      case 'car':
        return (
          <>
            <Path
              d="M12.5 22l2.8-6.6c.5-1.3 1.6-2.1 3-2.1h11.4c1.4 0 2.5.8 3 2.1l2.8 6.6"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M17.5 15.5h13l1.8 5h-16.6Z"
              fill="#fff"
              stroke={s}
              strokeWidth={2}
            />
            <Path
              d="M5 29.5c0-4.8 3.8-7.5 8.5-7.5h21c4.7 0 8.5 2.7 8.5 7.5v4.3c0 1.2-.9 2.2-2.1 2.2H7.1c-1.2 0-2.1-1-2.1-2.2Z"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Circle
              cx={13.5}
              cy={35.5}
              r={4}
              fill="#fff"
              stroke={s}
              strokeWidth={2.4}
            />
            <Circle
              cx={34.5}
              cy={35.5}
              r={4}
              fill="#fff"
              stroke={s}
              strokeWidth={2.4}
            />
            <Circle cx={13.5} cy={35.5} r={1.2} fill={s} />
            <Circle cx={34.5} cy={35.5} r={1.2} fill={s} />
            <Circle cx={39} cy={27.5} r={1.5} fill={s} />
          </>
        );
      case 'bag':
        return (
          <>
            <Path
              d="M9.5 16h29l-2.3 21.5a3 3 0 0 1-3 2.7H14.8a3 3 0 0 1-3-2.7Z"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M17.5 20v-5.5a6.5 6.5 0 0 1 13 0V20"
              fill="none"
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M24 33.5s-5.2-3.3-5.2-6.6c0-1.9 1.5-3.1 3.1-3.1 1.1 0 2.1.7 2.1 1.5 0-.8 1-1.5 2.1-1.5 1.6 0 3.1 1.2 3.1 3.1 0 3.3-5.2 6.6-5.2 6.6Z"
              fill="#fff"
              stroke={s}
              strokeWidth={2}
            />
          </>
        );
      case 'house':
        return (
          <>
            <Path
              d="M10 21v16.5a2.5 2.5 0 0 0 2.5 2.5h23a2.5 2.5 0 0 0 2.5-2.5V21"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M5.5 23 24 7.5 42.5 23"
              fill="none"
              stroke={s}
              strokeWidth={2.6}
            />
            <Path
              d="M20 40v-8a4 4 0 0 1 8 0v8"
              fill="#fff"
              stroke={s}
              strokeWidth={2.2}
            />
            <Circle
              cx={24}
              cy={24.5}
              r={2.4}
              fill="#fff"
              stroke={s}
              strokeWidth={2}
            />
          </>
        );
      case 'gamepad':
        return (
          <>
            <Path
              d="M14.5 15.5h19c6 0 9.5 5.3 9.5 11.3 0 4.2-2.1 7.2-5.2 7.2-2.6 0-4.1-2.1-5.6-4.2H15.8c-1.5 2.1-3 4.2-5.6 4.2-3.1 0-5.2-3-5.2-7.2 0-6 3.5-11.3 9.5-11.3Z"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M14 21.5v7M10.5 25h7"
              fill="none"
              stroke={s}
              strokeWidth={2.4}
            />
            <Circle cx={31.5} cy={22.5} r={1.9} fill={s} />
            <Circle
              cx={36}
              cy={27}
              r={1.9}
              fill="#fff"
              stroke={s}
              strokeWidth={1.8}
            />
          </>
        );
      case 'medical':
        return (
          <>
            <Rect
              x={5}
              y={15.5}
              width={38}
              height={24.5}
              rx={3.5}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M18 15.5v-2.8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v2.8"
              fill="none"
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M24 21.5v12.5M17.8 27.8h12.4"
              fill="none"
              stroke="#fff"
              strokeWidth={4.4}
            />
          </>
        );
      case 'book':
        return (
          <>
            <Path
              d="M24 12.5c-3.2-2.6-8.2-3.7-16-3.7v26.7c7.8 0 12.8 1.1 16 3.7"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M24 12.5c3.2-2.6 8.2-3.7 16-3.7v26.7c-7.8 0-12.8 1.1-16 3.7"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path d="M24 12.5v26.7" fill="none" stroke={s} strokeWidth={2.2} />
            <Path
              d="M12.5 17.5c3.2.1 6 .6 8 1.4M12.5 23.5c3.2.1 6 .6 8 1.4"
              fill="none"
              stroke={s}
              strokeWidth={2}
              opacity={0.5}
            />
          </>
        );
      case 'gift':
        return (
          <>
            <Path
              d="M11 25.5h26v12a2.5 2.5 0 0 1-2.5 2.5h-21a2.5 2.5 0 0 1-2.5-2.5Z"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Rect
              x={8}
              y={19}
              width={32}
              height={6.5}
              rx={1.5}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path d="M24 19v21" fill="none" stroke={s} strokeWidth={2.2} />
            <Path
              d="M24 19c-7.5 0-9.8-2.8-9.8-5.2 0-2.2 1.8-3.5 3.8-3.5 3 0 6 3.8 6 8.7Zm0 0c7.5 0 9.8-2.8 9.8-5.2 0-2.2-1.8-3.5-3.8-3.5-3 0-6 3.8-6 8.7Z"
              fill="#fff"
              stroke={s}
              strokeWidth={2.2}
            />
          </>
        );
      case 'briefcase':
        return (
          <>
            <Rect
              x={4}
              y={17.5}
              width={40}
              height={21.5}
              rx={3.5}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M18 17.5v-3.7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3.7"
              fill="none"
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M4 25.5h15M29 25.5h15"
              fill="none"
              stroke={s}
              strokeWidth={2}
              opacity={0.5}
            />
            <Rect
              x={20}
              y={23}
              width={8}
              height={6}
              rx={1.5}
              fill="#fff"
              stroke={s}
              strokeWidth={2.2}
            />
          </>
        );
      case 'medal':
        return (
          <>
            <Path
              d="M13.5 5.5h9.2l-4 12.5-5.2-3.2Z"
              fill={f}
              stroke={s}
              strokeWidth={2.2}
            />
            <Path
              d="M34.5 5.5h-9.2l4 12.5 5.2-3.2Z"
              fill={f}
              stroke={s}
              strokeWidth={2.2}
            />
            <Circle
              cx={24}
              cy={29.5}
              r={11.5}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M24 23.5l2 4 4.4.7-3.2 3.1.8 4.4-4-2.1-4 2.1.8-4.4-3.2-3.1 4.4-.7Z"
              fill="#fff"
              stroke={s}
              strokeWidth={1.8}
            />
          </>
        );
      case 'invest':
        return (
          <>
            <Circle
              cx={19.5}
              cy={30}
              r={12}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M14.5 24.5l5 6 5-6M19.5 30.5v7M15.5 33h8"
              fill="none"
              stroke={s}
              strokeWidth={2.2}
            />
            <Path
              d="M28 19.5 38.5 9M38.5 9H31M38.5 9v7.5"
              fill="none"
              stroke={s}
              strokeWidth={2.6}
            />
          </>
        );
      case 'clock':
        return (
          <>
            <Circle
              cx={24}
              cy={26.5}
              r={14}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M24 18.5v8l5.5 3.8"
              fill="none"
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M19.5 7.5h9M24 7.5v5"
              fill="none"
              stroke={s}
              strokeWidth={2.4}
            />
            {showHighlight ? (
              <Path
                d="M13.5 26.5a10.5 10.5 0 0 1 4-8.2"
                fill="none"
                stroke="#fff"
                strokeWidth={2.2}
                opacity={0.9}
              />
            ) : null}
          </>
        );
      case 'wallet-plus':
        return (
          <>
            <Path
              d="M6 15.5c0-3 2.2-5 5.2-5H34v5"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M6 15.5h30a4 4 0 0 1 4 4V35a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Circle cx={32.5} cy={26.5} r={2} fill={s} />
            <Circle
              cx={37.5}
              cy={36}
              r={8}
              fill="#fff"
              stroke={s}
              strokeWidth={2.2}
            />
            <Path
              d="M37.5 32.5v7M34 36h7"
              fill="none"
              stroke={s}
              strokeWidth={2.2}
            />
          </>
        );
      case 'target':
        return (
          <>
            <Circle
              cx={24}
              cy={24}
              r={16}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Circle
              cx={24}
              cy={24}
              r={8.5}
              fill="#fff"
              stroke={s}
              strokeWidth={2.2}
            />
            <Circle cx={24} cy={24} r={2.6} fill={s} />
            <Path
              d="M35 13l6-6M41 7l.2 4.2M41 7l-4.2-.2"
              fill="none"
              stroke={s}
              strokeWidth={2.2}
            />
          </>
        );
      case 'pie':
        return (
          <>
            <Circle
              cx={22.5}
              cy={26.5}
              r={15}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M27 21V7.5A14.5 14.5 0 0 1 40.5 21Z"
              fill="#fff"
              stroke={s}
              strokeWidth={2.4}
            />
            {showHighlight ? (
              <Path
                d="M13 26.5a9.5 9.5 0 0 1 5-8.4"
                fill="none"
                stroke="#fff"
                strokeWidth={2.2}
                opacity={0.9}
              />
            ) : null}
          </>
        );
      case 'manual':
        return (
          <>
            <Path
              d="M10 8.5h24.5a3 3 0 0 1 3 3v25a3 3 0 0 1-3 3H13.5a3.5 3.5 0 0 1-3.5-3.5Z"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path d="M15.5 8.5v31" fill="none" stroke={s} strokeWidth={2.2} />
            <Path
              d="M25 8.5v10l3.2-2.6 3.2 2.6v-10"
              fill="#fff"
              stroke={s}
              strokeWidth={2}
            />
            <Path
              d="M10 36a3.5 3.5 0 0 1 3.5-3.5h24"
              fill="none"
              stroke={s}
              strokeWidth={2.2}
            />
          </>
        );
      case 'export':
        return (
          <>
            <Path
              d="M8 29v8.5a3 3 0 0 0 3 3h26a3 3 0 0 0 3-3V29l-5-9H13Z"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M8 29h10l2.5 4h7l2.5-4h10"
              fill="none"
              stroke={s}
              strokeWidth={2.2}
            />
            <Path
              d="M24 6.5v15M17 15l7 7 7-7"
              fill="none"
              stroke={s}
              strokeWidth={2.6}
            />
          </>
        );
      case 'gear':
        return (
          <>
            <Circle
              cx={24}
              cy={24}
              r={10.5}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Circle
              cx={24}
              cy={24}
              r={4}
              fill="#fff"
              stroke={s}
              strokeWidth={2.2}
            />
            <G stroke={s} strokeWidth={3.4}>
              <Path d="M24 8.5v4M24 35.5v4M8.5 24h4M35.5 24h4M13 13l2.9 2.9M32.1 32.1 35 35M35 13l-2.9 2.9M15.9 32.1 13 35" />
            </G>
          </>
        );
      case 'calendar':
        return (
          <>
            <Rect
              x={7}
              y={10}
              width={34}
              height={30}
              rx={4}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M16 6v8M32 6v8M7 20h34"
              fill="none"
              stroke={s}
              strokeWidth={2.4}
            />
            <Circle cx={24} cy={30} r={2.6} fill={s} />
          </>
        );
      case 'week':
        return (
          <>
            <Rect
              x={7}
              y={10}
              width={34}
              height={30}
              rx={4}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M16 6v8M32 6v8M7 20h34"
              fill="none"
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M14 27h20M14 33h12"
              fill="none"
              stroke={s}
              strokeWidth={2.4}
            />
          </>
        );
      case 'yen':
        return (
          <>
            <Rect
              x={7}
              y={10}
              width={34}
              height={30}
              rx={4}
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M16 6v8M32 6v8M7 20h34"
              fill="none"
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M18.5 24.5l5.5 6.5 5.5-6.5M24 31v7M19.5 34.5h9"
              fill="none"
              stroke={s}
              strokeWidth={2.2}
            />
          </>
        );
      case 'wallet':
        return (
          <>
            <Path
              d="M6 15.5c0-3 2.2-5 5.2-5H34v5"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M6 15.5h30a4 4 0 0 1 4 4V35a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M40 22.5h-7a4 4 0 0 0 0 8h7"
              fill="#fff"
              stroke={s}
              strokeWidth={2.2}
            />
            <Circle cx={33.5} cy={26.5} r={1.6} fill={s} />
          </>
        );
      case 'parcel':
      default:
        return (
          <>
            <Path
              d="M8 14.5 24 7l16 7.5v19L24 41 8 33.5Z"
              fill={f}
              stroke={s}
              strokeWidth={2.4}
            />
            <Path
              d="M8 14.5l16 7 16-7M24 21.5V41"
              fill="none"
              stroke={s}
              strokeWidth={2.2}
            />
            {showHighlight ? (
              <Path
                d="M15.5 11l16 7.2"
                fill="none"
                stroke="#fff"
                strokeWidth={3}
              />
            ) : null}
          </>
        );
    }
  };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {renderBody()}
    </Svg>
  );
}

export const CatIcon = React.memo(CatIconInner);
CatIcon.displayName = 'CatIcon';
