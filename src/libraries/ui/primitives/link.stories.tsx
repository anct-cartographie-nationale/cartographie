import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CoopLogo } from '../logos';
import { Link } from './link';

const meta: Meta<typeof Link> = {
  title: 'Librairies/UI/Primitives/Lien',
  component: Link,
  args: { href: '/mentions-legales', children: 'Mentions légales' }
};

export default meta;

type Story = StoryObj<typeof Link>;

export const ParDefaut: Story = { name: 'Par défaut' };

export const Primaire: Story = { name: 'Primaire', args: { color: 'link-primary' } };

export const NouvelOnglet: Story = {
  name: 'Dans un nouvel onglet, avec un logo',
  args: {
    href: 'https://coop-numerique.anct.gouv.fr',
    target: '_blank',
    color: 'link-primary',
    icon: <CoopLogo width={20} height={20} className='inline' />,
    children: 'La Coop de la médiation numérique'
  }
};
