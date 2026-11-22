import { Redirect } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import {
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  Header,
  Input,
  LanguageSwitcher,
  RatingStars,
  ScreenContainer,
  Skeleton,
  Text,
  ThemeToggle,
} from '@/components/ui';
import { formatCOP, formatEngine, useLanguage } from '@/i18n';
import { useTheme, type ColorTokens, type TypographyVariant } from '@/theme';

/** Dev-only catalogue of every base component, for checking light/dark and ES/EN by eye. */
export default function DesignSystemScreen() {
  if (!__DEV__) return <Redirect href="/" />;
  return <Catalogue />;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { theme } = useTheme();
  return (
    <View style={{ gap: theme.spacing.md }}>
      <Text variant="overline" color="textSecondary" accessibilityRole="header">
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

const Row = ({ children }: { children: ReactNode }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
    {children}
  </View>
);

function Catalogue() {
  const { t } = useTranslation();
  const { colors, theme } = useTheme();
  const lang = useLanguage();
  const [chip, setChip] = useState<'electrician' | 'plumber' | 'painter'>('electrician');
  const colorNames = Object.keys(colors).filter((k) => k !== 'scrim') as (keyof ColorTokens)[];
  const typeNames = Object.keys(theme.typography) as TypographyVariant[];

  return (
    <ScreenContainer header={<Header title={t('designSystem.title')} back />}>
      <Section title={t('settings.appearance')}>
        <ThemeToggle />
        <LanguageSwitcher />
      </Section>

      <Section title={t('designSystem.buttons')}>
        <Button label={t('designSystem.primary')} icon="search" fullWidth />
        <Button label={t('home.offerService')} variant="action" icon="hand-right" fullWidth />
        <Button label={t('designSystem.ghost')} variant="ghost" fullWidth />
        <Row>
          <Button label={t('designSystem.loading')} loading />
          <Button label={t('designSystem.disabled')} disabled size="sm" />
        </Row>
      </Section>

      <Section title={t('designSystem.inputs')}>
        <Input
          label={t('designSystem.nameLabel')}
          placeholder={t('designSystem.namePlaceholder')}
        />
        <Input
          label={t('designSystem.phoneLabel')}
          keyboardType="phone-pad"
          defaultValue="300 123"
          error={t('designSystem.phoneError')}
        />
      </Section>

      <Section title={t('designSystem.chips')}>
        <Row>
          {(['electrician', 'plumber', 'painter'] as const).map((k) => (
            <Chip
              key={k}
              label={t(`trades.${k}`)}
              selected={chip === k}
              onPress={() => setChip(k)}
            />
          ))}
        </Row>
        <Row>
          <Badge label={t('designSystem.badgeNew')} tone="accent" />
          <Badge label={t('designSystem.badgeVerified')} tone="success" />
          <Badge label={t('designSystem.badgePending')} tone="warning" />
          <Badge label={t('common.mockBadge')} tone="info" />
        </Row>
        <Row>
          <Avatar name="Laura Gómez" />
          <Avatar name="Andrés Rosero" size={56} />
          <RatingStars value={4.5} />
        </Row>
      </Section>

      <Section title={t('designSystem.cards')}>
        <Card>
          <Text variant="h3">{t('designSystem.cardTitle')}</Text>
          <Text color="textSecondary">{t('designSystem.cardBody')}</Text>
        </Card>
        <Card>
          <View style={{ gap: 10 }}>
            <Skeleton width="60%" height={18} />
            <Skeleton height={14} />
            <Skeleton width="80%" height={14} />
          </View>
        </Card>
      </Section>

      <Section title={t('designSystem.feedback')}>
        <Card tone="secondary">
          <EmptyState
            icon="file-tray-outline"
            title={t('designSystem.emptyTitle')}
            body={t('designSystem.emptyBody')}
          />
        </Card>
      </Section>

      <Section title={t('designSystem.currency')}>
        <Text variant="h2">{formatCOP(80000, lang)}</Text>
        <Text variant="caption" color="textSecondary">
          {formatEngine()}
        </Text>
      </Section>

      <Section title={t('designSystem.typography')}>
        {typeNames.map((v) => (
          <Text key={v} variant={v} numberOfLines={1}>
            {v} · {t('designSystem.sample')}
          </Text>
        ))}
      </Section>

      <Section title={t('designSystem.colors')}>
        <Row>
          {colorNames.map((name) => (
            <View key={name} style={{ width: 96, gap: 4 }}>
              <View
                style={{
                  height: 44,
                  borderRadius: theme.radius.md,
                  backgroundColor: colors[name],
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
              <Text variant="caption" numberOfLines={1}>
                {name}
              </Text>
              <Text variant="caption" color="textSecondary">
                {colors[name]}
              </Text>
            </View>
          ))}
        </Row>
      </Section>
    </ScreenContainer>
  );
}
