import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  /** Safe-area edges to pad. Tab screens skip 'bottom' (the tab bar handles it). */
  edges?: Edge[];
  padded?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  header?: ReactNode;
};

export function ScreenContainer({
  children,
  scroll = true,
  edges = ['top', 'left', 'right'],
  padded = true,
  contentStyle,
  header,
}: Props) {
  const { colors, theme } = useTheme();
  const pad: ViewStyle = padded
    ? { paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.xxl }
    : {};
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: colors.background }}>
      {header}
      {scroll ? (
        <ScrollView
          contentContainerStyle={[pad, { gap: theme.spacing.xl }, contentStyle]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, pad, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}
