import React from 'react';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { colors } from '../../theme/tokens';

function LedgerAvatarInner({ size }: { size: number }) {
  const id = React.useId();

  return (
    <Svg width={size} height={size} viewBox="18 18 72 72">
      <Defs>
        <LinearGradient id={`${id}-forest`} x2="100%" y2="100%">
          <Stop offset="0" stopColor={colors.markForest} />
          <Stop offset="1" stopColor={colors.markPine} />
        </LinearGradient>
        <LinearGradient
          id={`${id}-gold`}
          gradientUnits="userSpaceOnUse"
          x1="34"
          y1="33"
          x2="48"
          y2="72"
        >
          <Stop offset="0" stopColor={colors.markChampagne} />
          <Stop offset="1" stopColor={colors.markBrass} />
        </LinearGradient>
      </Defs>
      <Circle cx={54} cy={54} r={36} fill={`url(#${id}-forest)`} />
      <Path fill={`url(#${id}-gold)`} d="M34 38L54 30V59L34 67Z" />
      <Path
        fill={colors.fillSoft}
        d="M58 36L74 30V55C74 64 70 69 62 71L34 78V72L52 65Q58 62.6 58 56Z"
      />
    </Svg>
  );
}

export const LedgerAvatar = React.memo(LedgerAvatarInner);
LedgerAvatar.displayName = 'LedgerAvatar';
