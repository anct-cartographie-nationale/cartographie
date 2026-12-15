import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Breadcrumbs } from './Breadcrumbs';

const meta: Meta<typeof Breadcrumbs> = {
  title: 'Librairies/UI/Blocs/Fil d’Ariane',
  component: Breadcrumbs,
  args: {
    items: [{ label: 'France', href: '/' }, { label: 'Centre-Val de Loire', href: '/centre-val-de-loire' }, { label: 'Cher' }]
  }
};

export default meta;

type Story = StoryObj<typeof Breadcrumbs>;

export const ParDefaut: Story = { name: 'Par défaut' };
