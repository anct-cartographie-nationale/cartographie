import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor } from 'storybook/test';
import { provide } from '@/libraries/injection';
import { CONTACT_ACTION, type ContactActionProps } from '@/shared/injection/keys/contact-action.key';
import { NAVBAR_CONFIG, type NavbarConfig } from '../../action/navbar-config.key';
import { Navbar } from './Navbar.slot';

const ContactDeLEquipe = ({ children, className }: ContactActionProps) => (
  <button type='button' className={className}>
    {children}
  </button>
);

const EnTete = ({ configuration }: { configuration: NavbarConfig }) => {
  provide(NAVBAR_CONFIG, configuration);
  provide(CONTACT_ACTION, ContactDeLEquipe);

  return <Navbar searchSlot={<p>Rechercher une adresse</p>} filtersSlot={<p>Filtrer les lieux</p>} />;
};

const meta: Meta<typeof EnTete> = {
  title: 'Marque/Présenter l’en-tête',
  component: EnTete,
  args: {
    configuration: {
      logoUrl: '/images/app-logo.svg',
      appName: "Lieux d'inclusion numérique",
      helpLabel: 'Aide',
      integrationUrl: '/integrer'
    }
  }
};

export default meta;

type Story = StoryObj<typeof EnTete>;

export const CartographieNationale: Story = { name: 'Cartographie nationale' };

export const StructureQuiIntegreLaCarte: Story = {
  name: 'Une structure qui intègre la carte y met son nom, son accueil et son aide',
  tags: ['interaction'],
  args: {
    configuration: {
      appName: 'Cartographie du Cher',
      homeUrl: '/centre-val-de-loire/cher',
      helpUrl: 'https://aide.example.fr',
      helpLabel: 'Nous écrire'
    }
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Cartographie du Cher' })).toHaveAttribute(
      'href',
      '/centre-val-de-loire/cher'
    );
    await expect(canvas.getByRole('link', { name: 'Nous écrire' })).toHaveAttribute('href', 'https://aide.example.fr');
  }
};

export const RetourALAccueil: Story = {
  name: 'Le retour à l’accueil garde les filtres et oublie la page de la liste',
  tags: ['interaction'],
  parameters: {
    nextjs: { navigation: { pathname: '/lieux', query: { services: 'Aide aux démarches administratives', page: '2' } } }
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: "Lieux d'inclusion numérique" })).toHaveAttribute(
      'href',
      '/?services=Aide+aux+d%C3%A9marches+administratives'
    );
  }
};

export const MenuDesFiltres: Story = {
  name: 'Sur un petit écran, le menu de l’en-tête ouvre les filtres',
  tags: ['interaction'],
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const filtres = await canvas.findByText('Filtrer les lieux');
    await expect(filtres.checkVisibility()).toBe(false);

    await userEvent.click(canvas.getByRole('button', { name: 'Ouvrir le menu' }));

    await waitFor(() => expect(filtres.checkVisibility()).toBe(true));
  }
};
