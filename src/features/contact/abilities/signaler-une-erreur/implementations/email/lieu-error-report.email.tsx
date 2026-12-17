import { Hr, Link, Section, Text } from 'react-email';
import { EmailLayout } from '@/libraries/react-email/components';
import { Courriel } from '../../../../domain/courriel';
import { LienDuLieu } from '../../domain/lien-du-lieu';
import type { Signalement } from '../../domain/signalement';

export const LieuErrorReportEmail = ({ lieuNom, lieuUrl, informations, precision, email }: Signalement) => (
  <EmailLayout preview={`Erreur signalée sur ${lieuNom}`}>
    <Text className='text-xs text-neutral font-bold uppercase mt-6 mb-1'>Lieu concerné</Text>
    <Text className='text-sm mt-0'>
      {lieuNom}
      <br />
      <Link href={lieuUrl} className='text-primary break-all'>
        {lieuUrl}
      </Link>
    </Text>

    <Text className='text-xs text-neutral font-bold uppercase mb-1'>Informations inexactes</Text>
    <ul className='text-sm mt-0 pl-5'>
      {informations.map((information) => (
        <li key={information}>{information}</li>
      ))}
    </ul>

    {precision && (
      <Section className='mb-6'>
        <Hr className='border-base-300 mb-6' />
        <Text className='text-xs text-neutral font-bold uppercase mb-1'>Précision</Text>
        <Text className='text-sm mt-0 whitespace-pre-line'>{precision}</Text>
      </Section>
    )}

    <Text className='text-xs text-neutral font-bold uppercase mb-1'>Adresse e-mail</Text>
    <Text className='text-sm mt-0'>
      {email ? (
        <Link href={`mailto:${email}`} className='text-primary break-all'>
          {email}
        </Link>
      ) : (
        'Non renseignée'
      )}
    </Text>
  </EmailLayout>
);

LieuErrorReportEmail.PreviewProps = {
  lieuNom: 'Bibliothèque de Vienne',
  lieuUrl: LienDuLieu('https://cartographie.societenumerique.gouv.fr/auvergne-rhone-alpes/isere/lieux/6403'),
  informations: ['Horaires d’ouverture', 'Adresse'],
  precision: 'Le lieu est fermé le samedi depuis septembre.',
  email: Courriel('jeanne@example.org')
} satisfies Signalement;

export default LieuErrorReportEmail;
