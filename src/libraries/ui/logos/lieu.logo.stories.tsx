import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LieuLogo } from './lieu.logo';

const meta: Meta<typeof LieuLogo> = {
  title: 'Librairies/UI/Logos/Lieu',
  component: LieuLogo
};

export default meta;

type Story = StoryObj<typeof LieuLogo>;

export const ParDefaut: Story = { name: 'Par défaut' };
