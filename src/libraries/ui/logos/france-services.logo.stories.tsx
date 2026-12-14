import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FranceServicesLogo } from './france-services.logo';

const meta: Meta<typeof FranceServicesLogo> = {
  title: 'Librairies/UI/Logos/France services',
  component: FranceServicesLogo
};

export default meta;

type Story = StoryObj<typeof FranceServicesLogo>;

export const ParDefaut: Story = { name: 'Par défaut' };
