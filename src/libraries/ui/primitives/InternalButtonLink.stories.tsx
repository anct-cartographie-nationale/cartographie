import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { InternalButtonLink } from './InternalButtonLink';

const meta: Meta<typeof InternalButtonLink> = {
  title: 'Librairies/UI/Primitives/Lien interne en bouton',
  component: InternalButtonLink,
  args: { href: '/lieux', children: 'Afficher la liste des lieux' }
};

export default meta;

type Story = StoryObj<typeof InternalButtonLink>;

export const Primaire: Story = { name: 'Primaire', args: { color: 'btn-primary' } };

export const Contour: Story = { name: 'Contour', args: { color: 'btn-primary', kind: 'btn-outline' } };
