import { Redirect } from 'expo-router';

// TEMP(Phase 0): routes to the design system until onboarding + tabs land.
export default function Index() {
  return <Redirect href="/dev/design-system" />;
}
