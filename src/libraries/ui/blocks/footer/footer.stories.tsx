import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RepubliqueFrancaiseLogo } from '../../logos';
import { Footer } from './footer';

const meta: Meta<typeof Footer> = {
  title: 'Librairies/UI/Blocs/Pied de page/Pied de page',
  component: Footer,
  args: {
    children: <RepubliqueFrancaiseLogo />,
    categories: [
      {
        name: 'Ressources',
        links: [
          { key: 'integrer', linkProps: { href: '/integrer', children: 'Intégrer la cartographie' } },
          { key: 'aide', linkProps: { href: '/aide', children: 'Aide' } }
        ]
      }
    ]
  }
};

export default meta;

type Story = StoryObj<typeof Footer>;

export const ParDefaut: Story = { name: 'Par défaut' };
