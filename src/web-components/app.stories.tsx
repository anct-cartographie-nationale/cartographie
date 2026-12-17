import type { Meta, StoryObj } from '@storybook/react-vite';
import { createElement } from 'react';
import { expect, screen, waitFor } from 'storybook/test';
import { App } from './app';
import { AvecApiEtCarteTemoins } from './doublures';
import './index';

const meta: Meta<typeof App> = {
  title: 'Web component/Application',
  component: App,
  decorators: [
    (Story) => (
      <AvecApiEtCarteTemoins>
        <Story />
      </AvecApiEtCarteTemoins>
    )
  ],
  args: { appName: 'Cartographie du Cher', apiUrl: 'https://carto.example.fr/api' }
};

export default meta;

type Story = StoryObj<typeof App>;

export const CarteDeFrance: Story = {
  name: 'Carte de France'
};

export const ListeDesLieux: Story = {
  name: 'Liste des lieux',
  args: { routeInitiale: '/lieux' }
};

export const FicheDUnLieu: Story = {
  name: 'Fiche d’un lieu',
  args: { routeInitiale: '/centre-val-de-loire/cher/lieux/mediatheque-de-bourges' }
};

export const StatistiquesSurLaCarte: Story = {
  name: 'La carte de France compte les lieux de chaque région',
  tags: ['interaction'],
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Centre-Val de Loire : 2 lieux')).toBeInTheDocument();
  }
};

export const TotalDesLieux: Story = {
  name: 'La carte de France propose la liste de tous les lieux',
  tags: ['interaction'],
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Afficher la liste des 2 lieux' })).toBeVisible();
  }
};

export const VersUneRegion: Story = {
  name: 'Choisir une région affiche ses départements',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('link', { name: 'Centre-Val de Loire' }));

    await waitFor(() => expect(canvas.getByLabelText('Appels à l’API')).toHaveTextContent('total de centre-val-de-loire ?'));
  }
};

export const Region: Story = {
  name: 'Une région part de son total de lieux',
  tags: ['interaction'],
  args: { routeInitiale: '/centre-val-de-loire' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Afficher la liste des 2 lieux' })).toBeVisible();
  }
};

export const RegionInconnue: Story = {
  name: 'Une région inconnue n’est pas trouvée',
  tags: ['interaction'],
  args: { routeInitiale: '/atlantide' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Région non trouvée')).toBeVisible();
  }
};

export const Departement: Story = {
  name: 'Un département liste ses lieux dix par dix',
  tags: ['interaction'],
  args: { routeInitiale: '/centre-val-de-loire/cher' },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByLabelText('Appels à l’API')).toHaveTextContent('lieux du département 18, page 1 par 10 ?')
    );
  }
};

export const DeuxiemePage: Story = {
  name: 'La page demandée dans l’adresse est chargée',
  tags: ['interaction'],
  args: { routeInitiale: '/centre-val-de-loire/cher?page=2' },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByLabelText('Appels à l’API')).toHaveTextContent('lieux du département 18, page 2 par 10 ?')
    );
  }
};

export const DepartementInconnu: Story = {
  name: 'Un département inconnu n’est pas trouvé',
  tags: ['interaction'],
  args: { routeInitiale: '/centre-val-de-loire/atlantide' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Page non trouvée')).toBeVisible();
  }
};

export const Autour: Story = {
  name: 'Autour d’une position liste les lieux les plus proches',
  tags: ['interaction'],
  args: { routeInitiale: '/autour?lat=47.08&lng=2.39' },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByLabelText('Appels à l’API')).toHaveTextContent('lieux autour, page 1 par 10 ?lat=47.08&lng=2.39')
    );
  }
};

export const AutourSansPosition: Story = {
  name: 'Autour sans position n’est pas trouvé',
  tags: ['interaction'],
  args: { routeInitiale: '/autour' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Page non trouvée')).toBeVisible();
  }
};

export const TousLesLieux: Story = {
  name: 'La liste nationale charge les lieux par 24',
  tags: ['interaction'],
  args: { routeInitiale: '/lieux' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'Médiathèque de Bourges' })).toBeVisible();
  }
};

export const LieuxDUneRegion: Story = {
  name: 'La liste d’une région charge ses lieux',
  tags: ['interaction'],
  args: { routeInitiale: '/centre-val-de-loire/lieux' },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByLabelText('Appels à l’API')).toHaveTextContent(
        'lieux de la région centre-val-de-loire, page 1 par 24 ?'
      )
    );
  }
};

export const LieuxDUneRegionInconnue: Story = {
  name: 'La liste d’une région inconnue n’est pas trouvée',
  tags: ['interaction'],
  args: { routeInitiale: '/atlantide/lieux' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Région non trouvée')).toBeVisible();
  }
};

export const LieuxDUnDepartement: Story = {
  name: 'La liste d’un département charge ses lieux par 24',
  tags: ['interaction'],
  args: { routeInitiale: '/centre-val-de-loire/cher/lieux' },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByLabelText('Appels à l’API')).toHaveTextContent('lieux du département 18, page 1 par 24 ?')
    );
  }
};

export const LieuxDUnDepartementInconnu: Story = {
  name: 'La liste d’un département inconnu n’est pas trouvée',
  tags: ['interaction'],
  args: { routeInitiale: '/centre-val-de-loire/atlantide/lieux' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Page non trouvée')).toBeVisible();
  }
};

export const Fiche: Story = {
  name: 'La fiche d’un lieu affiche le lieu chargé',
  tags: ['interaction'],
  args: { routeInitiale: '/centre-val-de-loire/cher/lieux/mediatheque-de-bourges' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { level: 1, name: 'Médiathèque de Bourges' })).toBeVisible();
  }
};

export const FicheInconnue: Story = {
  name: 'La fiche d’un lieu inconnu n’est pas trouvée',
  tags: ['interaction'],
  args: { routeInitiale: '/centre-val-de-loire/cher/lieux/lieu-inconnu' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Lieu non trouvé')).toBeVisible();
  }
};

export const FicheDansUnDepartementInconnu: Story = {
  name: 'La fiche d’un lieu dans un département inconnu n’est pas trouvée',
  tags: ['interaction'],
  args: { routeInitiale: '/centre-val-de-loire/atlantide/lieux/mediatheque-de-bourges' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Page non trouvée')).toBeVisible();
  }
};

export const LienCourtVersLaFiche: Story = {
  name: 'Le lien court d’un lieu mène à sa fiche',
  tags: ['interaction'],
  args: { routeInitiale: '/lieux/mediatheque-de-bourges' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { level: 1, name: 'Médiathèque de Bourges' })).toBeVisible();
  }
};

export const LienCourtInconnu: Story = {
  name: 'Le lien court d’un lieu inconnu ne mène à aucune fiche',
  tags: ['interaction'],
  args: { routeInitiale: '/lieux/lieu-inconnu' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Lieu non trouvé')).toBeVisible();
  }
};

export const LienCourtHorsTerritoire: Story = {
  name: 'Le lien court d’un lieu sans région ni département ne mène à aucune fiche',
  tags: ['interaction'],
  args: { routeInitiale: '/lieux/lieu-hors-territoire' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Lieu non trouvé')).toBeVisible();
  }
};

export const TerritoireRestreint: Story = {
  name: 'Restreinte à un département, la carte ne remonte pas à la France',
  tags: ['interaction'],
  args: { routeInitiale: '/centre-val-de-loire/cher', territoireType: 'departements', territoires: '18' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('2 lieux trouvés')).toBeVisible();
    await expect(canvas.queryByRole('link', { name: 'France' })).not.toBeInTheDocument();
  }
};

export const PositionDeLaCarte: Story = {
  name: 'La carte se centre sur la position donnée par la balise',
  tags: ['interaction'],
  args: { latitude: 47.08, longitude: 2.39, zoom: 9 },
  play: async ({ canvas }) => {
    await expect(await canvas.findByLabelText('Position de la carte')).toHaveTextContent('47.08 2.39 9');
  }
};

export const SiteDIntegration: Story = {
  name: 'L’intégration de la carte se propose depuis le site donné par la balise',
  tags: ['interaction'],
  args: { siteUrl: 'https://carto.example.fr' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Intégrer la carte sur votre site' })).toHaveAttribute(
      'href',
      'https://carto.example.fr/integrer'
    );
  }
};

export const AfficherLaCarte: Story = {
  name: 'Sur un petit écran, la carte s’affiche à la demande',
  tags: ['interaction'],
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Afficher la carte' }));

    await expect(await canvas.findByRole('button', { name: 'Masquer la carte' })).toBeVisible();
  }
};

export const MenuDesFiltres: Story = {
  name: 'Sur un petit écran, le menu de l’en-tête ouvre les filtres',
  tags: ['interaction'],
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const besoins = await canvas.findByText('Besoins');
    await expect(besoins.checkVisibility()).toBe(false);

    await userEvent.click(canvas.getByRole('button', { name: 'Ouvrir le menu' }));

    await waitFor(() => expect(besoins.checkVisibility()).toBe(true));
  }
};

export const MenuEnHautADroite: Story = {
  name: 'Sur un petit écran, le menu est en haut à droite, l’aide et le lien d’intégration en dessous',
  tags: ['interaction'],
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const menu = await canvas.findByRole('button', { name: 'Ouvrir le menu' });
    const aide = canvas.getByRole('link', { name: 'Aide' });
    const lien = canvas.getByRole('link', { name: 'Intégrer la carte sur votre site' });
    await expect(lien).toBeVisible();
    await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(aide.getBoundingClientRect().top);
    await expect(menu.getBoundingClientRect().left).toBeGreaterThan(aide.getBoundingClientRect().right);

    await userEvent.click(menu);
    await expect(canvas.getByRole('button', { name: 'Fermer le menu' })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Fermer le menu' }));
    await expect(menu).toHaveFocus();
  }
};

export const FiltrerParBesoin: Story = {
  name: 'Filtrer par besoin recompte les lieux de la carte',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Besoins' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Aide aux démarches administratives' }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(canvas.getByLabelText('Appels à l’API')).toHaveTextContent(
        'statistiques ?services=Aide+aux+d%C3%A9marches+administratives'
      )
    );
  }
};

export const SourcesDesLieux: Story = {
  name: 'Le filtre de disponibilité propose les sources des lieux',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Disponibilité' }));

    await expect(await screen.findByRole('option', { name: 'France services' })).toBeInTheDocument();
  }
};

export const Balise: Story = {
  name: 'Balise dans une page tierce',
  render: () =>
    createElement('cartographie-inclusion-numerique', {
      'app-name': 'Cartographie du Cher',
      'api-url': 'https://carto.example.fr/api',
      'route-initiale': '/centre-val-de-loire/cher/lieux'
    })
};

export const BaliseNommee: Story = {
  name: 'La balise nomme la cartographie',
  tags: ['interaction'],
  render: () => createElement('cartographie-inclusion-numerique', { 'app-name': 'Cartographie de l’Indre' }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Cartographie de l’Indre' })).toBeVisible();
  }
};

export const BaliseAvecRouteInitiale: Story = {
  name: 'La balise choisit la page de départ',
  tags: ['interaction'],
  render: () => createElement('cartographie-inclusion-numerique', { 'route-initiale': '/centre-val-de-loire/cher/lieux' }),
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByLabelText('Appels à l’API')).toHaveTextContent('lieux du département 18, page 1 par 24 ?')
    );
  }
};

export const BaliseAvecPosition: Story = {
  name: 'La balise centre la carte sur sa position',
  tags: ['interaction'],
  render: () => createElement('cartographie-inclusion-numerique', { latitude: '47.08', longitude: '2.39', zoom: '9' }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByLabelText('Position de la carte')).toHaveTextContent('47.08 2.39 9');
  }
};

export const BaliseAvecAide: Story = {
  name: 'La balise renvoie le bouton d’aide vers sa page d’aide',
  tags: ['interaction'],
  render: () => createElement('cartographie-inclusion-numerique', { 'help-url': 'https://cher.example.fr/aide' }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Aide' })).toHaveAttribute('href', 'https://cher.example.fr/aide');
  }
};

export const BaliseSansAide: Story = {
  name: 'Sans page d’aide, le bouton d’aide écrit à l’équipe de la cartographie',
  tags: ['interaction'],
  render: () => createElement('cartographie-inclusion-numerique', { 'app-name': 'Cartographie du Cher' }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Aide' })).toHaveAttribute(
      'href',
      'mailto:carto@inclusion-numerique.anct.gouv.fr?subject=Demande%20de%20contact'
    );
  }
};
