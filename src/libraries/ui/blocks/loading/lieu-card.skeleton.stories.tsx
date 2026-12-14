import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LieuCardSkeleton } from './lieu-card.skeleton';

const meta: Meta<typeof LieuCardSkeleton> = {
  title: 'Librairies/UI/Blocs/Chargement/Carte d’un lieu',
  component: LieuCardSkeleton
};

export default meta;

type Story = StoryObj<typeof LieuCardSkeleton>;

export const ParDefaut: Story = { name: 'Par défaut' };
