import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FooterLinks } from './footer-links';

const meta: Meta<typeof FooterLinks> = {
  title: 'Librairies/UI/Blocs/Pied de page/Liens',
  component: FooterLinks,
  decorators: [
    (Story) => (
      <nav aria-label='Liens du pied de page' className='flex gap-4 p-4'>
        <Story />
      </nav>
    )
  ],
  args: {
    links: [
      { key: 'mentions-legales', linkProps: { href: '/mentions-legales', children: 'Mentions légales' } },
      { key: 'donnees-personnelles', linkProps: { href: '/donnees-personnelles', children: 'Données personnelles' } }
    ]
  }
};

export default meta;

type Story = StoryObj<typeof FooterLinks>;

export const ParDefaut: Story = { name: 'Par défaut' };
