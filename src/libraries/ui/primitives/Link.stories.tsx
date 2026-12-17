import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Link } from './Link';

const meta: Meta<typeof Link> = {
  title: 'Librairies/UI/Primitives/Lien',
  component: Link,
  args: { href: '/mentions-legales', children: 'Mentions légales' }
};

export default meta;

type Story = StoryObj<typeof Link>;

export const ParDefaut: Story = { name: 'Par défaut' };

export const Primaire: Story = { name: 'Primaire', args: { color: 'link-primary' } };
