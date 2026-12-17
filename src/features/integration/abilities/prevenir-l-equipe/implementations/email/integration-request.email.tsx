import { Column, Hr, Link, Row, Section, Text } from 'react-email';
import { EmailLayout } from '@/libraries/react-email/components';
import { CodeDeTerritoire } from '../../../../domain/code-de-territoire';
import { Courriel } from '../../../../domain/courriel';
import type { IntegrationRequest } from '../../../../domain/integration-request';
import { SORTIE_LABELS, territoireLabel, VUE_LABELS } from '../../domain/integration-request-labels';
import { integrationRequestSubject } from '../../domain/integration-request-subject';

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Row className='mb-3'>
    <Column className='w-36 align-top'>
      <Text className='m-0 text-xs text-neutral font-bold uppercase'>{label}</Text>
    </Column>
    <Column className='align-top'>
      <Text className='m-0 text-sm'>{children}</Text>
    </Column>
  </Row>
);

const formatDate = (date: Date): string =>
  date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

type IntegrationRequestEmailProps = IntegrationRequest & {
  sentAt: Date;
};

export const IntegrationRequestEmail = ({ sentAt, ...request }: IntegrationRequestEmailProps) => (
  <EmailLayout preview={integrationRequestSubject(request)}>
    <Text className='text-lg font-bold mt-6 mb-2'>Nouvelle intégration de la cartographie</Text>
    <Text className='text-sm text-neutral mb-6'>
      Demande de{' '}
      <Link href={`mailto:${request.email}`} className='text-primary break-all'>
        {request.email}
      </Link>
    </Text>

    <Section className='bg-[#f6f6f6] rounded p-5 mb-6'>
      <Field label='Territoire'>{territoireLabel(request.territoire)}</Field>
      <Field label='Vue'>{VUE_LABELS[request.vue]}</Field>
      <Field label='Sortie'>{SORTIE_LABELS[request.sortie]}</Field>
      {request.sortie === 'web-component' && (
        <>
          <Field label='Titre'>{request.personnalisation.titre}</Field>
          <Field label='Logo'>{request.personnalisation.logoUrl || 'Non renseigné'}</Field>
          <Field label='Couleur'>{request.personnalisation.couleurPrincipale ?? 'Par défaut'}</Field>
        </>
      )}
      <Field label='Envoyé le'>{formatDate(sentAt)}</Field>
    </Section>

    <Section className='mb-6'>
      <Text className='text-xs text-neutral font-bold uppercase mb-2'>Lien</Text>
      <Link href={request.lien} className='text-primary text-sm break-all'>
        {request.lien}
      </Link>
    </Section>

    {(request.sortie === 'iframe' || request.sortie === 'web-component') && (
      <Section className='mb-6'>
        <Hr className='border-base-300 mb-6' />
        <Text className='text-xs text-neutral font-bold uppercase mb-2'>Code</Text>
        <pre className='bg-[#f6f6f6] rounded p-4 text-xs whitespace-pre-wrap break-all m-0'>{request.code}</pre>
      </Section>
    )}
  </EmailLayout>
);

IntegrationRequestEmail.PreviewProps = {
  email: Courriel('marie.dupont@example.fr'),
  territoire: { type: 'departement', code: CodeDeTerritoire('29'), nom: 'Finistère' },
  vue: 'filtree',
  sortie: 'iframe',
  lien: 'https://cartographie.societenumerique.gouv.fr/bretagne/finistere?territoire_type=departements&territoires=29',
  code: '<iframe src="https://cartographie.societenumerique.gouv.fr/bretagne/finistere?integration=iframe"></iframe>',
  sentAt: new Date('2026-11-03T15:30:00')
} satisfies IntegrationRequestEmailProps;

export default IntegrationRequestEmail;
