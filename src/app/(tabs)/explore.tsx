import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';

import {
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  Header,
  Input,
  RatingStars,
  ScreenContainer,
  Text,
} from '@/components/ui';
import { businessDefaults } from '@/config/defaults';
import { formatCOP, useLanguage } from '@/i18n';
import { useEnter } from '@/lib/useEnter';
import { popularTrades, professionals, type TradeKey } from '@/mocks';
import { useTheme } from '@/theme';

export default function Explore() {
  const { t } = useTranslation();
  const { colors, theme } = useTheme();
  const lang = useLanguage();
  const enter = useEnter();
  const [trade, setTrade] = useState<TradeKey | null>(null);
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return professionals.filter(
      (p) =>
        (!trade || p.trade === trade) &&
        (!q ||
          p.name.toLowerCase().includes(q) ||
          t(`trades.${p.trade}`).toLowerCase().includes(q)),
    );
  }, [trade, query, t]);

  return (
    <ScreenContainer header={<Header title={t('explore.title')} />}>
      <Input
        label={t('explore.searchLabel')}
        placeholder={t('explore.searchPlaceholder')}
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
      >
        {popularTrades.map((k) => (
          <Chip
            key={k}
            label={t(`trades.${k}`)}
            selected={trade === k}
            onPress={() => setTrade(trade === k ? null : k)}
          />
        ))}
      </ScrollView>

      <View style={{ gap: theme.spacing.md }}>
        <View
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <Text variant="h3" accessibilityRole="header">
            {t('explore.professionalsTitle', { city: businessDefaults.defaultCity })}
          </Text>
          <Badge label={t('common.mockBadge')} tone="info" />
        </View>
        {list.map((p, i) => (
          <Animated.View key={p.id} entering={enter(i)}>
            <Card>
              <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
                <Avatar name={p.name} size={56} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text variant="h3">{p.name}</Text>
                  <Text color="textSecondary">{t(`trades.${p.trade}`)}</Text>
                  <RatingStars value={p.rating} />
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons
                      name="navigate-circle-outline"
                      size={16}
                      color={colors.textSecondary}
                    />
                    <Text variant="caption" color="textSecondary">
                      {t('explore.approxZone', { zone: t(`zones.${p.zone}`) })}
                    </Text>
                  </View>
                  <Text variant="bodyStrong">
                    {t('explore.rate', { amount: formatCOP(p.rateCOP, lang) })} ·{' '}
                    {t(`home.${p.payKey}`)}
                  </Text>
                  <Button
                    label={t('explore.viewProfile')}
                    variant="ghost"
                    size="sm"
                    style={{ marginTop: theme.spacing.xs }}
                  />
                </View>
              </View>
            </Card>
          </Animated.View>
        ))}
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <Ionicons name="lock-closed-outline" size={16} color={colors.textSecondary} />
          <Text variant="caption" color="textSecondary" style={{ flex: 1 }}>
            {t('explore.contactHidden')}
          </Text>
        </View>
      </View>
    </ScreenContainer>
  );
}
