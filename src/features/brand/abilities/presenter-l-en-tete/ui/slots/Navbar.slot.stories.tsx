import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { provide } from '@/libraries/injection';
import { CONTACT_ACTION, type ContactActionProps } from '../../action/contact-action.key';
import { NAVBAR_CONFIG, type NavbarConfig } from '../../action/navbar-config.key';
import { Navbar } from './Navbar.slot';

const ContactDeLEquipe = ({ children, className }: ContactActionProps) => (
  <button type='button' className={className}>
    {children}
  </button>
);

const EnTete = ({
  configuration,
  avecFiltres = true,
  dansUneIframe = false
}: {
  configuration: NavbarConfig;
  avecFiltres?: boolean;
  dansUneIframe?: boolean;
}) => {
  provide(NAVBAR_CONFIG, configuration);
  provide(CONTACT_ACTION, ContactDeLEquipe);

  return avecFiltres ? (
    <Navbar searchSlot={<p>Rechercher une adresse</p>} filtersSlot={<p>Filtrer les lieux</p>} dansUneIframe={dansUneIframe} />
  ) : (
    <Navbar dansUneIframe={dansUneIframe} />
  );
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

export const IntegrationDansLaBarre: Story = {
  name: 'Sur un grand écran, le lien d’intégration reste dans la barre',
  tags: ['interaction'],
  globals: { viewport: { value: 'desktop', isRotated: false } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Intégrer la carte sur votre site' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Ouvrir le menu' })).not.toBeInTheDocument();
  }
};

export const PageSansFiltres: Story = {
  name: 'Sur un petit écran sans filtres, le lien d’intégration remplace le menu',
  tags: ['interaction'],
  args: { avecFiltres: false },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Intégrer la carte sur votre site' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Ouvrir le menu' })).not.toBeInTheDocument();
  }
};

export const IntegreeDansUneIframe: Story = {
  name: 'Intégrée dans une iframe, la barre garde la recherche, les filtres et l’aide, sans la marque ni le lien d’intégration',
  tags: ['interaction'],
  args: { dansUneIframe: true },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Rechercher une adresse')).toBeVisible();
    await expect(canvas.getByText('Filtrer les lieux')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Aide' })).toBeVisible();
    await expect(canvas.queryByRole('link', { name: "Lieux d'inclusion numérique" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole('link', { name: 'Intégrer la carte sur votre site' })).not.toBeInTheDocument();
  }
};
