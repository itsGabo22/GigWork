import { useTranslation } from 'react-i18next';

import { Button, EmptyState, Header, ScreenContainer } from '@/components/ui';

export default function Requests() {
  const { t } = useTranslation();
  return (
    <ScreenContainer header={<Header title={t('requests.title')} />}>
      <EmptyState
        icon="document-text-outline"
        title={t('requests.emptyTitle')}
        body={t('requests.emptyBody')}
        action={<Button label={t('requests.publish')} variant="action" icon="add" />}
      />
    </ScreenContainer>
  );
}
