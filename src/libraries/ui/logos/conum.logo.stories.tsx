import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ConumLogo } from './conum.logo';

const meta: Meta<typeof ConumLogo> = {
  title: 'Librairies/UI/Logos/Conseillers numériques',
  component: ConumLogo
};

export default meta;

type Story = StoryObj<typeof ConumLogo>;

export const ParDefaut: Story = { name: 'Par défaut' };
