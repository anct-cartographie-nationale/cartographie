import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MonInclusionNumeriqueLogo } from './mon-inclusion-numerique.logo';

const meta: Meta<typeof MonInclusionNumeriqueLogo> = {
  title: 'Librairies/UI/Logos/Mon inclusion numérique',
  component: MonInclusionNumeriqueLogo
};

export default meta;

type Story = StoryObj<typeof MonInclusionNumeriqueLogo>;

export const ParDefaut: Story = { name: 'Par défaut' };
