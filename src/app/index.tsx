import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';

import { readPref, storageKeys } from '@/lib/storage';

/** Entry gate: onboarding once, then the tab shell. */
export default function Index() {
  const [target, setTarget] = useState<'/onboarding' | '/(tabs)' | null>(null);
  useEffect(() => {
    readPref(storageKeys.onboardingDone).then((v) =>
      setTarget(v === '1' ? '/(tabs)' : '/onboarding'),
    );
  }, []);
  return target ? <Redirect href={target} /> : null;
}
