import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { UiIcon } from '../../components/icons/UiIcon';
import { CircleButton } from '../../components/ui/CircleButton';
import { MoneyText } from '../../components/ui/MoneyText';
import { colors, radius } from '../../theme/tokens';

const HERO_IMG = require('../../assets/images/hero.jpg');

interface HomeHeroCardProps {
  month: number;
  balance: number;
  income: number;
  expense: number;
  ratioPct: number;
  ratioLabel: string;
  privacy: boolean;
  onTogglePrivacy: () => void;
}

export function HomeHeroCard({
  month,
  balance,
  income,
  expense,
  ratioPct,
  ratioLabel,
  privacy,
  onTogglePrivacy,
}: HomeHeroCardProps) {
  const reducedMotion = useReducedMotion();

  // 英雄卡轻微 Ken Burns 呼吸缩放
  const heroScale = useSharedValue(reducedMotion ? 1.06 : 1.14);
  useEffect(() => {
    if (reducedMotion) {
      heroScale.value = 1.06;
      return;
    }
    heroScale.value = withSequence(
      withTiming(1.06, {
        duration: 1100,
        easing: Easing.bezier(0.32, 0.72, 0.28, 1),
      }),
      withRepeat(
        withTiming(1.12, {
          duration: 18000,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true,
      ),
    );
  }, [heroScale, reducedMotion]);

  const heroImgStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heroScale.value }],
  }));

  return (
    <View style={styles.heroCard}>
      <Animated.Image
        source={HERO_IMG}
        resizeMode="cover"
        style={[styles.heroImg, heroImgStyle]}
      />
      <LinearGradient
        colors={[
          'rgba(44, 30, 22, 0.45)',
          'rgba(44, 30, 22, 0.22)',
          'rgba(44, 30, 22, 0.04)',
          'rgba(44, 30, 22, 0)',
        ]}
        locations={[0, 0.48, 0.78, 1]}
        start={{ x: 0, y: 0.2 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={[
          'rgba(44, 30, 22, 0)',
          'rgba(44, 30, 22, 0.22)',
          'rgba(44, 30, 22, 0.64)',
        ]}
        locations={[0.5, 0.76, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.heroBody}>
        <Text style={styles.heroTopLabel}>{month}月 · 月度结余</Text>

        <View style={styles.heroAmountRow}>
          <MoneyText
            cents={balance}
            animated
            style={styles.heroAmount}
            maskVariant="hero"
            maskColor="#ffffff"
            maskMinHeight={44}
          />
          <CircleButton
            icon={privacy ? 'eye-off' : 'eye'}
            variant="heroEye"
            accessibilityLabel={privacy ? '显示金额' : '隐藏金额'}
            onPress={onTogglePrivacy}
          />
        </View>

        <View style={styles.heroPills}>
          <View style={styles.heroPill}>
            <UiIcon name="trend-up" size={16} color="#ffffff" />
            <Text style={styles.heroPillText}>收入 </Text>
            <MoneyText
              cents={income}
              animated
              style={styles.heroPillNum}
              maskVariant="light"
              maskColor="#ffffff"
              maskDotSize={4}
            />
          </View>
          <View style={styles.heroPill}>
            <UiIcon name="trend-down" size={16} color="#ffffff" />
            <Text style={styles.heroPillText}>支出 </Text>
            <MoneyText
              cents={expense}
              animated
              style={styles.heroPillNum}
              maskVariant="light"
              maskColor="#ffffff"
              maskDotSize={4}
            />
          </View>
        </View>

        <View style={styles.heroRatio}>
          <View style={styles.ratioTrack}>
            <LinearGradient
              colors={[colors.peach1, colors.peach2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.ratioFill, { width: `${ratioPct}%` }]}
            />
          </View>
          <Text style={styles.ratioText}>{ratioLabel}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    marginHorizontal: 16,
    marginTop: 8,
    minHeight: 166,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: '#5c4334',
    shadowColor: '#78543c',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 6,
  },
  heroImg: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  heroBody: {
    padding: 16,
  },
  heroTopLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.94)',
    letterSpacing: 0.5,
  },
  heroAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    minHeight: 44,
  },
  heroAmount: {
    fontSize: 40,
    lineHeight: 44,
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(46, 32, 24, 0.30)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  heroPillText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#ffffff',
  },
  heroPillNum: {
    fontSize: 14,
    color: '#ffffff',
  },
  heroRatio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  ratioTrack: {
    flex: 1,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    overflow: 'hidden',
  },
  ratioFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  ratioText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.96)',
    textShadowColor: 'rgba(38, 24, 16, 0.65)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
});
