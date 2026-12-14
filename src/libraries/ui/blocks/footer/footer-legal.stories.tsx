import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FooterLegal } from './footer-legal';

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
