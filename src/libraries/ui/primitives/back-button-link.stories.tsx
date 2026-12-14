import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BackButtonLink } from './back-button-link';

const meta: Meta<typeof BackButtonLink> = {
  title: 'Librairies/UI/Primitives/Lien de retour',
  component: BackButtonLink,
  args: { href: '/lieux', kind: 'btn-link', children: 'Retour à la liste' }
};

export default meta;

type Story = StoryObj<typeof BackButtonLink>;

export const ParDefaut: Story = { name: 'Par défaut' };
