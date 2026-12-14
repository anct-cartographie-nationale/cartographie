import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CoopLogo } from './coop.logo';

const meta: Meta<typeof CoopLogo> = {
  title: 'Librairies/UI/Logos/La Coop',
  component: CoopLogo
};

export default meta;

type Story = StoryObj<typeof CoopLogo>;

export const ParDefaut: Story = { name: 'Par défaut' };
