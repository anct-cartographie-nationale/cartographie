import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { provide } from '@/libraries/injection';
import { MAP_CONFIG } from '@/shared/injection';
import { DepartementLieuxPage } from './departement-lieux.page';
import { centreValDeLoire, cher, lieuxExemples, plusieursPages, premierePage } from './lieux.exemples';

const meta: Meta<typeof DepartementLieuxPage> = {
  title: 'Pages/Lieux/Lieux d’un département',
  component: DepartementLieuxPage,
  decorators: [
    (Story) => {
      provide(MAP_CONFIG, {});
      return <Story />;
    }
  ],
  args: {
    region: centreValDeLoire,
    departement: cher,
    exportHref: 'data:text/csv,nom%0AM%C3%A9diath%C3%A8que'
  }
};

export default meta;

type Story = StoryObj<typeof DepartementLieuxPage>;

export const QuelquesLieux: Story = {
  name: 'Quelques lieux',
  args: { paginated: premierePage(lieuxExemples) }
};

export const PlusieursPages: Story = {
  name: 'Plusieurs pages',
  args: { paginated: plusieursPages(lieuxExemples) }
};
