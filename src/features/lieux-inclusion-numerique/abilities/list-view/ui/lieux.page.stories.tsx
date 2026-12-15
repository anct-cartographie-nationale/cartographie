import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { lieuxExemples, maintenantDesExemples, plusieursPages, premierePage } from './lieux.exemples';
import { LieuxPage } from './lieux.page';

const meta: Meta<typeof LieuxPage> = {
  title: 'Pages/Lieux/Liste des lieux',
  component: LieuxPage,
  args: {
    breadcrumbsItems: [{ label: 'France', href: '/' }, { label: 'Liste des lieux' }],
    mapHref: '/',
    exportHref: 'data:text/csv,nom%0AM%C3%A9diath%C3%A8que',
    searchParams: new URLSearchParams(),
    maintenant: maintenantDesExemples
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

export const Exporter: Story = {
  name: 'Exporter annonce l’export des lieux de la liste',
  tags: ['interaction'],
  args: { paginated: premierePage(lieuxExemples) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Exporter' }));

    await expect(await canvas.findByText('Export de 3 lieux en cours…')).toBeVisible();
  }
};
