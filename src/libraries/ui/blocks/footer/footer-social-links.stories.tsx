import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CoopLogo, MonInclusionNumeriqueLogo } from '../../logos';
import { FooterSocialLinks } from './footer-social-links';

const meta: Meta<typeof FooterSocialLinks> = {
  title: 'Librairies/UI/Blocs/Pied de page/Réseaux sociaux',
  component: FooterSocialLinks,
  args: {
    links: [
      {
        key: 'coop',
        linkProps: {
          href: 'https://coop-numerique.anct.gouv.fr',
          icon: <CoopLogo width={32} height={32} />,
          children: 'La Coop de la médiation numérique'
        }
      },
      {
        key: 'mon-inclusion-numerique',
        linkProps: {
          href: 'https://inclusion-numerique.anct.gouv.fr',
          icon: <MonInclusionNumeriqueLogo width={32} height={32} />,
          children: 'Mon inclusion numérique'
        }
      }
    ]
  }
};

export default meta;

type Story = StoryObj<typeof FooterSocialLinks>;

export const ParDefaut: Story = { name: 'Par défaut' };
