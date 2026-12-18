import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FooterLegal } from './FooterLegal';

const meta: Meta<typeof FooterLegal> = {
  title: 'Librairies/UI/Blocs/Pied de page/Mentions légales',
  component: FooterLegal,
  args: { accessibility: 'Non' }
};

export default meta;

type Story = StoryObj<typeof FooterLegal>;

export const NonConforme: Story = { name: 'Accessibilité non conforme' };

export const PartiellementConforme: Story = {
  name: 'Accessibilité partiellement conforme',
  args: { accessibility: 'Partiellement' }
};

export const DansUneCarteIntegree: Story = {
  name: 'Dans une carte intégrée en iframe, liens dans un nouvel onglet',
  args: { nouvelOnglet: true }
};
