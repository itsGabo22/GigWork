import { useTranslation } from 'react-i18next';
import { Image, View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

type Props = { name: string; uri?: string; size?: number };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

export function Avatar({ name, uri, size = 48 }: Props) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const label = t('a11y.avatar', { name });
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (uri) {
    return <Image source={{ uri }} style={shape} accessibilityLabel={label} accessible />;
  }
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={[
        shape,
        {
          backgroundColor: colors.surfaceSecondary,
          alignItems: 'center',
          justifyContent: 'center',
        },
      ]}
    >
      <Text
        variant="bodyStrong"
        color="primary"
        style={{ fontSize: size * 0.38, lineHeight: size * 0.46 }}
      >
        {initials(name)}
      </Text>
    </View>
  );
}
