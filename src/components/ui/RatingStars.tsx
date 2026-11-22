import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

type Props = { value: number; size?: number; showValue?: boolean };

/** Display-only rating (0–5, halves rounded). Not interactive in Phase 0. */
export function RatingStars({ value, size = 16, showValue = true }: Props) {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const v = Math.max(0, Math.min(5, Math.round(value * 2) / 2));
  const shown = v.toLocaleString(i18n.language, { minimumFractionDigits: 1 });
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={t('a11y.rating', { value: shown })}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={v >= i ? 'star' : v >= i - 0.5 ? 'star-half' : 'star-outline'}
          size={size}
          color={colors.accent}
        />
      ))}
      {showValue ? (
        <Text variant="caption" color="textSecondary" style={{ marginLeft: 4 }}>
          {shown}
        </Text>
      ) : null}
    </View>
  );
}
