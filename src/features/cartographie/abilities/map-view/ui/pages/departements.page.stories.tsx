import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Departement, Region } from '@/libraries/collectivites';
import { provide } from '@/libraries/injection';
import { MAP_CONFIG } from '@/shared/injection';
import { DepartementsPage } from './departements.page';

const localisation = { longitude: 1.685_278, latitude: 47.480_556 };

const centreValDeLoire: Region = {
  code: '24',
  nom: 'Centre-Val de Loire',
  slug: 'centre-val-de-loire',
  departements: ['18', '28', '36', '37', '41', '45'],
  zoom: 8,
  localisation
};

const departements: Departement[] = [
  { code: '18', nom: 'Cher', slug: 'cher', zoom: 9.3, localisation, fuseauHoraire: 'Europe/Paris' },
  { code: '28', nom: 'Eure-et-Loir', slug: 'eure-et-loir', zoom: 9.3, localisation, fuseauHoraire: 'Europe/Paris' },
  { code: '36', nom: 'Indre', slug: 'indre', zoom: 9.3, localisation, fuseauHoraire: 'Europe/Paris' },
  { code: '37', nom: 'Indre-et-Loire', slug: 'indre-et-loire', zoom: 9.3, localisation, fuseauHoraire: 'Europe/Paris' },
  { code: '41', nom: 'Loir-et-Cher', slug: 'loir-et-cher', zoom: 9.3, localisation, fuseauHoraire: 'Europe/Paris' },
  { code: '45', nom: 'Loiret', slug: 'loiret', zoom: 9.3, localisation, fuseauHoraire: 'Europe/Paris' }
];

const meta: Meta<typeof DepartementsPage> = {
  title: 'Pages/Cartographie/Départements d’une région',
  component: DepartementsPage,
  decorators: [
    (Story) => {
      provide(MAP_CONFIG, {});
      return <Story />;
    }
  ],
  args: { region: centreValDeLoire, departements, totalLieux: 532 }
};

export default meta;

type Story = StoryObj<typeof DepartementsPage>;

export const CentreValDeLoire: Story = { name: 'Centre-Val de Loire' };
