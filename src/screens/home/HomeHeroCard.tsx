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
import { colors } from '../../theme/tokens';

const HERO_IMG = require('../../assets/images/hero.jpg');

const HERO_SHADOW = {
  shadowColor: '#78543c',
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.16,
  shadowRadius: 24,
  elevation: 6,
} as const;

const RATIO_TEXT_SHADOW = {
  textShadowColor: 'rgba(38, 24, 16, 0.65)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 5,
} as const;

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
    <View
      className="mx-s4 mt-s2 min-h-[166px] rounded-card overflow-hidden bg-[#5c4334]"
      style={HERO_SHADOW}>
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

      <View className="p-s4">
        <Text className="text-[12px] font-semibold text-[rgba(255,255,255,0.94)] tracking-[0.5px]">
          {month}月 · 月度结余
        </Text>

        <View className="flex-row items-center gap-s2 mt-[6px] min-h-[44px]">
          <MoneyText
            cents={balance}
            animated
            className="text-[40px] leading-[44px] text-white tracking-[0.5px]"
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

        <View className="flex-row flex-wrap gap-s2 mt-[10px]">
          <View className="flex-row items-center gap-s1 bg-[rgba(46,32,24,0.30)] border border-[rgba(255,255,255,0.24)] rounded-pill py-s1 px-s3">
            <UiIcon name="trend-up" size={16} color="#ffffff" />
            <Text className="text-[12px] font-medium text-white">收入 </Text>
            <MoneyText
              cents={income}
              animated
              className="text-[14px] text-white"
              maskVariant="light"
              maskColor="#ffffff"
              maskDotSize={4}
            />
          </View>
          <View className="flex-row items-center gap-s1 bg-[rgba(46,32,24,0.30)] border border-[rgba(255,255,255,0.24)] rounded-pill py-s1 px-s3">
            <UiIcon name="trend-down" size={16} color="#ffffff" />
            <Text className="text-[12px] font-medium text-white">支出 </Text>
            <MoneyText
              cents={expense}
              animated
              className="text-[14px] text-white"
              maskVariant="light"
              maskColor="#ffffff"
              maskDotSize={4}
            />
          </View>
        </View>

        <View className="flex-row items-center gap-s2 mt-s3">
          <View className="flex-1 h-s1 rounded-pill bg-[rgba(255,255,255,0.25)] overflow-hidden">
            <LinearGradient
              colors={[colors.peach1, colors.peach2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.ratioFill, { width: `${ratioPct}%` }]}
            />
          </View>
          <Text
            className="text-[12px] text-[rgba(255,255,255,0.96)]"
            style={RATIO_TEXT_SHADOW}>
            {ratioLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Animated.Image 与 LinearGradient 不是 NativeWind 包装组件，几何样式保留在 style
  heroImg: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  ratioFill: {
    height: '100%',
    borderRadius: 999,
  },
});
