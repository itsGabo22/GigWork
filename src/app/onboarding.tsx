import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View, useWindowDimensions } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  runOnUI,
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Text } from '@/components/ui';
import { businessDefaults } from '@/config/defaults';
import { storageKeys, writePref } from '@/lib/storage';
import { useTheme } from '@/theme';

type SlideKey = 'what' | 'findOrOffer' | 'safe';
const SLIDES: { key: SlideKey; icon: ComponentProps<typeof Ionicons>['name'] }[] = [
  { key: 'what', icon: 'people' },
  { key: 'findOrOffer', icon: 'search' },
  { key: 'safe', icon: 'shield-checkmark' },
];

export default function Onboarding() {
  const { t } = useTranslation();
  const { colors, theme } = useTheme();
  const { width } = useWindowDimensions();
  const x = useSharedValue(0);
  const [page, setPage] = useState(0);
  const scroller = useAnimatedRef<Animated.ScrollView>();
  const last = page === SLIDES.length - 1;

  const onScroll = useAnimatedScrollHandler((e) => {
    x.value = e.contentOffset.x;
  });

  const finish = async () => {
    await writePref(storageKeys.onboardingDone, '1');
    router.replace('/(tabs)');
  };
  const next = () => {
    if (last) return void finish();
    const to = (page + 1) * width;
    runOnUI(() => {
      scrollTo(scroller, to, 0, true);
    })();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ alignItems: 'flex-end', paddingHorizontal: theme.spacing.sm }}>
        <Button label={t('common.skip')} variant="ghost" size="sm" onPress={finish} />
      </View>

      <Animated.ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {SLIDES.map((s, i) => (
          <Slide key={s.key} index={i} x={x} width={width} icon={s.icon}>
            <Text variant="h1" align="center" accessibilityRole="header">
              {t(`onboarding.slides.${s.key}.title`, { city: businessDefaults.defaultCity })}
            </Text>
            <Text color="textSecondary" align="center">
              {t(`onboarding.slides.${s.key}.body`)}
            </Text>
          </Slide>
        ))}
      </Animated.ScrollView>

      <View style={{ padding: theme.spacing.xl, gap: theme.spacing.xl }}>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={t('onboarding.a11yProgress', {
            current: page + 1,
            total: SLIDES.length,
          })}
          style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}
        >
          {SLIDES.map((s, i) => (
            <Dot key={s.key} index={i} x={x} width={width} />
          ))}
        </View>
        <Button
          label={last ? t('common.start') : t('common.next')}
          icon={last ? 'checkmark' : 'arrow-forward'}
          onPress={next}
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
}

function Slide({
  index,
  x,
  width,
  icon,
  children,
}: {
  index: number;
  x: SharedValue<number>;
  width: number;
  icon: ComponentProps<typeof Ionicons>['name'];
  children: React.ReactNode;
}) {
  const { colors, theme } = useTheme();
  const reduce = useReducedMotion();
  const range = [(index - 1) * width, index * width, (index + 1) * width];
  const art = useAnimatedStyle(() => {
    if (reduce) return {};
    return {
      opacity: interpolate(x.value, range, [0, 1, 0], Extrapolation.CLAMP),
      transform: [
        { translateX: interpolate(x.value, range, [width * 0.35, 0, -width * 0.35]) },
        { scale: interpolate(x.value, range, [0.6, 1, 0.6], Extrapolation.CLAMP) },
        { rotate: `${interpolate(x.value, range, [-18, 0, 18])}deg` },
      ],
    };
  });
  return (
    <View
      style={{
        width,
        paddingHorizontal: theme.spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing.lg,
      }}
    >
      <Animated.View
        style={[
          {
            width: 180,
            height: 180,
            borderRadius: 90,
            backgroundColor: colors.surfaceSecondary,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: theme.spacing.xl,
          },
          art,
        ]}
      >
        <View
          style={{
            width: 112,
            height: 112,
            borderRadius: 56,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name={icon} size={56} color={colors.onPrimary} />
        </View>
      </Animated.View>
      {children}
    </View>
  );
}

function Dot({ index, x, width }: { index: number; x: SharedValue<number>; width: number }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const d = Math.abs(x.value / width - index);
    const k = Math.max(0, 1 - d);
    return { width: 8 + 16 * k, opacity: 0.35 + 0.65 * k };
  });
  return (
    <Animated.View
      style={[{ height: 8, borderRadius: 4, backgroundColor: colors.primary }, style]}
    />
  );
}
