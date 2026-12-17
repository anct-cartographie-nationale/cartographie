import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor } from 'storybook/test';
import type { LieuDetails } from '@/libraries/inclusion-numerique-api/types';
import { provide } from '@/libraries/injection';
import { EDIT_LIEU_ACTION, type EditLieuActionProps } from '../../action/edit-lieu-action.key';
import { FicheLieuPage } from './FicheLieuPage';

const ModificationDuLieu = ({ lieuNom }: EditLieuActionProps) => <p>Proposer une modification de {lieuNom}</p>;

const essentiel: LieuDetails = {
  id: 'mediatheque-de-bourges',
  nom: 'Médiathèque de Bourges',
  fuseauHoraire: 'Europe/Paris',
  osmOpeningHours: 'Mo-Fr 09:00-12:00,14:00-18:00; Sa 09:00-12:00',
  adresse: '12 rue Moyenne, 18000 Bourges',
  region: 'centre-val-de-loire',
  departement: 'cher',
  telephone: '02 48 00 00 01',
  priseRDV: 'https://rdv.example.fr',
  labels: ['Conseillers numériques'],
  source: 'Coop numérique',
  dateMaj: '2026-05-20',
  services: {
    competences: ['Maîtrise des outils numériques du quotidien'],
    cultureNumerique: ['Compréhension du monde numérique'],
    materielInformatique: ['Accès internet et matériel informatique']
  },
  typesAccompagnement: ['Accompagnement individuel', 'Atelier collectif'],
  publicsSpecifiques: ['Seniors'],
  prisesEnChargeSpecifiques: ['Surdité'],
  fraisACharge: ['Gratuit'],
  modalitesAcces: ['Se présenter'],
  mediateurs: []
};

const mediatheque: LieuDetails = {
  ...essentiel,
  isConum: true,
  siteInternet: 'https://mediatheque.example.fr',
  courriel: 'contact@mediatheque.example.fr',
  description: '<p>Un espace numérique ouvert à toutes et à tous, avec des ateliers chaque semaine.</p>',
  mediateurs: [{ nom: 'Camille Exemple', labels: ['Conseiller numérique'] }]
};

const meta: Meta<typeof FicheLieuPage> = {
  title: 'Pages/Lieux/Fiche d’un lieu',
  component: FicheLieuPage,
  decorators: [
    (Story) => {
      provide(EDIT_LIEU_ACTION, ModificationDuLieu);
      return <Story />;
    }
  ],
  args: {
    breadcrumbsItems: [
      { label: 'France', href: '/' },
      { label: 'Centre-Val de Loire', href: '/centre-val-de-loire' },
      { label: 'Cher', href: '/centre-val-de-loire/cher' },
      { label: 'Médiathèque de Bourges' }
    ],
    listHref: '/centre-val-de-loire/cher/lieux',
    lieuUrl: '/centre-val-de-loire/cher/lieux/mediatheque-de-bourges',
    maintenant: new Date('2026-06-15T10:00:00.000+02:00')
  }
};

export default meta;

type Story = StoryObj<typeof FicheLieuPage>;

export const LieuComplet: Story = {
  name: 'Lieu complet',
  args: { lieu: mediatheque }
};

export const HorairesDeLaSemaine: Story = {
  name: 'Les horaires affichés forment un tableau nommé, un jour par ligne',
  tags: ['interaction'],
  args: { lieu: mediatheque },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Afficher les horaires' }));

    const horaires = await canvas.findByRole('table', { name: 'Horaires d’ouverture du lieu' });
    await waitFor(() => expect(horaires).toBeVisible());
    await expect(canvas.getAllByRole('rowheader')).toHaveLength(7);
  }
};

export const AfficherPuisMasquerLesHoraires: Story = {
  name: 'Afficher les horaires déplie la semaine, les masquer la replie',
  tags: ['interaction'],
  args: { lieu: mediatheque },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Afficher les horaires' }));
    await canvas.findByRole('rowheader', { name: 'Lun.' });
    await userEvent.click(canvas.getByRole('button', { name: 'Masquer les horaires' }));

    await waitFor(() => expect(canvas.queryByRole('rowheader', { name: 'Lun.' })).toBeNull());
  }
};

export const LieuSansDescriptionNiMediateur: Story = {
  name: 'Lieu France services sans description ni médiateur',
  args: { lieu: { ...essentiel, isFranceServices: true } }
};
