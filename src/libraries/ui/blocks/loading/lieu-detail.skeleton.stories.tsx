import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LieuDetailSkeleton } from './lieu-detail.skeleton';

const meta: Meta<typeof LieuDetailSkeleton> = {
  title: 'Librairies/UI/Blocs/Chargement/Fiche d’un lieu',
  component: LieuDetailSkeleton
};

export default meta;

type Story = StoryObj<typeof LieuDetailSkeleton>;

export const ParDefaut: Story = { name: 'Par défaut' };
