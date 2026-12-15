import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { StatsSkeleton } from './StatsSkeleton';

const meta: Meta<typeof StatsSkeleton> = {
  title: 'Librairies/UI/Blocs/Chargement/Statistiques',
  component: StatsSkeleton
};

export default meta;

type Story = StoryObj<typeof StatsSkeleton>;

export const ParDefaut: Story = { name: 'Par défaut' };
