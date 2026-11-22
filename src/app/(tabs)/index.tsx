import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Badge, Button, Card, Chip, ScreenContainer, Text } from '@/components/ui';
import { businessDefaults } from '@/config/defaults';
import { formatCOP, useLanguage } from '@/i18n';
import { useEnter } from '@/lib/useEnter';
import { opportunities, popularTrades } from '@/mocks';
import { useTheme } from '@/theme';

export default function Home() {
  const { t } = useTranslation();
  const { colors, theme } = useTheme();
  const lang = useLanguage();
  const enter = useEnter();
  const city = businessDefaults.defaultCity;

  return (
    <ScreenContainer>
      <Animated.View entering={enter(0)} style={{ paddingTop: theme.spacing.lg, gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="location" size={16} color={colors.primary} />
          <Text variant="bodyStrong" color="primary">
            {city}
          </Text>
        </View>
        <Text variant="h1" accessibilityRole="header">
          {t('home.greeting')}
        </Text>
        <Text color="textSecondary">{t('home.subtitle', { city })}</Text>
      </Animated.View>

      <Animated.View entering={enter(1)} style={{ gap: theme.spacing.md }}>
        <Text variant="h3" accessibilityRole="header">
          {t('home.tradesTitle')}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
        >
          {popularTrades.map((k) => (
            <Chip key={k} label={t(`trades.${k}`)} />
          ))}
        </ScrollView>
      </Animated.View>

      <View style={{ gap: theme.spacing.md }}>
        <Animated.View
          entering={enter(2)}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Text variant="h3" accessibilityRole="header">
            {t('home.opportunitiesTitle')}
          </Text>
          <Badge label={t('common.mockBadge')} tone="info" />
        </Animated.View>

        {opportunities.map((o, i) => (
          <Animated.View key={o.id} entering={enter(3 + i)}>
            <Card>
              <View style={{ gap: theme.spacing.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <Text variant="h3" style={{ flex: 1 }}>
                    {t(`mocks.jobs.${o.titleKey}`)}
                  </Text>
                  <Text variant="caption" color="textSecondary">
                    {t('home.postedAgo', { count: o.hoursAgo })}
                  </Text>
                </View>
                <Text color="textSecondary">
                  {[city, t(`zones.${o.zone}`), t(`home.${o.payKey}`)].join(' · ')}
                </Text>
                <Text variant="h2" color="textPrimary">
                  {formatCOP(o.amountCOP, lang)}
                </Text>
                <Button
                  label={t('home.offerService')}
                  variant="action"
                  icon="hand-right-outline"
                  size="sm"
                  style={{ marginTop: theme.spacing.xs }}
                />
              </View>
            </Card>
          </Animated.View>
        ))}
        <Text variant="caption" color="textSecondary">
          {t('home.neutralNote')}
        </Text>
      </View>
    </ScreenContainer>
  );
}
