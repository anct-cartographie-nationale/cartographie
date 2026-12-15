import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { courrielEnHtml } from '@/libraries/react-email';
import { ApercuDuCourriel } from '@/libraries/react-email/components';
import { Courriel } from '../../../../domain/courriel';
import { LienDuLieu } from '../../domain/lien-du-lieu';
import type { Signalement } from '../../domain/signalement';
import { LieuErrorReportEmail } from './lieu-error-report.email';

const SIGNALEMENT: Signalement = {
  lieuNom: 'Bibliothèque de Vienne',
  lieuUrl: LienDuLieu('https://cartographie.societenumerique.gouv.fr/auvergne-rhone-alpes/isere/lieux/6403'),
  informations: ['Horaires d’ouverture', 'Adresse'],
  precision: 'Le lieu est fermé le samedi depuis septembre.\nL’entrée se fait désormais par la rue Victor Hugo.',
  email: Courriel('jeanne@example.org')
};

const meta: Meta = {
  title: 'Courriels/Contact/Signalement d’une erreur sur un lieu',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />
};

export default meta;

type Story = StoryObj;

export const Complet: Story = {
  name: 'Signalement avec une précision et une adresse e-mail',
  loaders: [courrielEnHtml(() => <LieuErrorReportEmail {...SIGNALEMENT} />)]
};

export const Anonyme: Story = {
  name: 'Signalement anonyme, sans précision',
  loaders: [
    courrielEnHtml(() => (
      <LieuErrorReportEmail {...SIGNALEMENT} informations={['Le lieu est définitivement fermé']} precision='' email='' />
    ))
  ]
};
