import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { lieuxExemples, plusieursPages, premierePage } from './lieux.exemples';
import { LieuxPage } from './lieux.page';

const meta: Meta<typeof LieuxPage> = {
  title: 'Pages/Lieux/Liste des lieux',
  component: LieuxPage,
  args: {
    breadcrumbsItems: [{ label: 'France', href: '/' }, { label: 'Liste des lieux' }],
    mapHref: '/',
    exportHref: 'data:text/csv,nom%0AM%C3%A9diath%C3%A8que',
    searchParams: new URLSearchParams()
  }
};

export default meta;

type Story = StoryObj<typeof LieuxPage>;

export const QuelquesLieux: Story = {
  name: 'Quelques lieux',
  args: { paginated: premierePage(lieuxExemples) }
};

export const PlusieursPages: Story = {
  name: 'Plusieurs pages',
  args: { paginated: plusieursPages(lieuxExemples) }
};

export const AucunLieu: Story = {
  name: 'Aucun lieu',
  args: { paginated: premierePage([]) }
};
