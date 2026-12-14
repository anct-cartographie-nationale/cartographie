import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LieuxListSkeleton } from './lieux-list.skeleton';

const meta: Meta<typeof LieuxListSkeleton> = {
  title: 'Librairies/UI/Blocs/Chargement/Liste des lieux',
  component: LieuxListSkeleton
};

export default meta;

type Story = StoryObj<typeof LieuxListSkeleton>;

export const ParDefaut: Story = { name: 'Par défaut' };
