import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CoopLogo } from '../logos';
import { ExternalLink } from './ExternalLink';

const meta: Meta<typeof ExternalLink> = {
  title: 'Librairies/UI/Primitives/Lien externe',
  component: ExternalLink,
  args: {
    href: 'https://coop-numerique.anct.gouv.fr',
    target: '_blank',
    color: 'link-primary',
    children: 'La Coop de la médiation numérique'
  }
};

export default meta;

type Story = StoryObj<typeof ExternalLink>;

export const NouvelOnglet: Story = { name: 'Dans un nouvel onglet' };

export const AvecUnLogo: Story = {
  name: 'Dans un nouvel onglet, avec un logo',
  args: { icon: <CoopLogo width={20} height={20} className='inline' /> }
};

export const Courriel: Story = {
  name: 'Adresse e-mail',
  render: () => (
    <ExternalLink href='mailto:contact@exemple.fr' color='link-primary'>
      contact@exemple.fr
    </ExternalLink>
  )
};
