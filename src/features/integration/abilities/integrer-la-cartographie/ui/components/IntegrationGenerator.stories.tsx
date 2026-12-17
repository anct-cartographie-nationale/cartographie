import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useMemo } from 'react';
import { expect, fireEvent, screen, waitFor } from 'storybook/test';
import { provide } from '@/libraries/injection';
import { actionTemoin, recus } from '@/libraries/temoin';
import { Recus } from '@/libraries/temoin/components';
import { type EchecDePrevenirLEquipe, PREVENIR_L_EQUIPE_ACTION } from '../../../../action/prevenir-l-equipe.key';
import { TERRITOIRE_SOURCE } from '../../action/territoire-source.key';
import type { TerritoireSource } from '../../domain/ports';
import type { Commune, Epci } from '../../domain/territoire';
import { IntegrationGenerator } from './IntegrationGenerator';

type Reponse = { success: true; data: undefined } | { success: false; error: EchecDePrevenirLEquipe };

const ENVOI_REUSSI: Reponse = { success: true, data: undefined };

const ENVOI_EN_ECHEC: Reponse = { success: false, error: 'internal-error' };

const SITE = 'https://cartographie.societenumerique.gouv.fr';

const LIEN_FILTRE_SUR_LYON = `${SITE}/auvergne-rhone-alpes/rhone?territoire_type=communes&territoires=69123&latitude=45.758&longitude=4.835&zoom=13&mtm_campaign=integrationweb&mtm_kwd=lyoncommune`;

const LIEN_CENTRE_SUR_LYON = `${SITE}/auvergne-rhone-alpes/rhone?latitude=45.758&longitude=4.835&zoom=13&mtm_campaign=integrationweb&mtm_kwd=lyoncommune`;

const IFRAME_SUR_LYON = `<iframe
  src="${SITE}/auvergne-rhone-alpes/rhone?territoire_type=communes&amp;territoires=69123&amp;latitude=45.758&amp;longitude=4.835&amp;zoom=13&amp;mtm_campaign=integrationweb&amp;mtm_kwd=lyoncommune&amp;integration=iframe"
  title="Cartographie des lieux d'inclusion numérique - Lyon"
  width="100%"
  height="800"
  style="border: 0"
  loading="lazy"
  allow="geolocation"
></iframe>
`;

const EMAIL = 'camille@lyon.fr';

const communes: Commune[] = [
  { code: '69123', nom: 'Lyon', codeDepartement: '69', localisation: { latitude: 45.758, longitude: 4.835 } },
  { code: '69266', nom: 'Villeurbanne', codeDepartement: '69', localisation: { latitude: 45.7667, longitude: 4.8803 } }
];

const epcis: Epci[] = [
  {
    code: '200046977',
    nom: 'Métropole de Lyon',
    communes: ['69123', '69266'],
    localisation: { latitude: 45.758, longitude: 4.835 }
  }
];

const nommes =
  <TTerritoire extends { nom: string }>(territoires: TTerritoire[]) =>
  (recherche: string): Promise<TTerritoire[]> =>
    Promise.resolve(territoires.filter(({ nom }) => nom.toLowerCase().includes(recherche.trim().toLowerCase())));

const sourceEnMemoire: TerritoireSource = { searchCommunes: nommes(communes), searchEpcis: nommes(epcis) };

const sourceIndisponible: TerritoireSource = {
  searchCommunes: () => Promise.reject(new Error('géoplateforme indisponible')),
  searchEpcis: () => Promise.reject(new Error('géoplateforme indisponible'))
};

const GenerateurTemoin = ({ reponse, source }: { reponse: Reponse; source: TerritoireSource }) => {
  const envoi = useMemo(() => actionTemoin<unknown, Reponse>(reponse), [reponse]);
  provide(TERRITOIRE_SOURCE, source);
  provide(PREVENIR_L_EQUIPE_ACTION, envoi.action);

  return (
    <div className='flex flex-col gap-4 p-4'>
      <IntegrationGenerator siteUrl={SITE} version='6.38.0' />
      <Recus de={envoi} libelle="Demandes d'intégration envoyées" />
    </div>
  );
};

const meta: Meta<typeof GenerateurTemoin> = {
  title: 'Intégration/Générer le code d’intégration',
  component: GenerateurTemoin,
  args: { reponse: ENVOI_REUSSI, source: sourceEnMemoire }
};

export default meta;

type Story = StoryObj<typeof GenerateurTemoin>;

type Scenario = Parameters<NonNullable<Story['play']>>[0];

const saisirLAdresse = ({ canvas, userEvent }: Scenario, email: string) =>
  userEvent.type(canvas.getByRole('textbox', { name: /Adresse e-mail/ }), email);

const choisirLEchelle = ({ canvas, userEvent }: Scenario, echelle: string) =>
  userEvent.click(canvas.getByRole('radio', { name: echelle }));

const rechercher = async (scenario: Scenario, echelle: string, champ: string | RegExp, saisie: string) => {
  await choisirLEchelle(scenario, echelle);
  await scenario.userEvent.type(scenario.canvas.getByRole('combobox', { name: champ }), saisie);
};

const choisirLyon = async (scenario: Scenario) => {
  await saisirLAdresse(scenario, EMAIL);
  await rechercher(scenario, 'Commune', 'Commune', 'Lyo');
  await scenario.userEvent.click(await scenario.canvas.findByRole('option', { name: /^Lyon/ }));
};

const ouvrirLOnglet = ({ canvas, userEvent }: Scenario, onglet: string) =>
  userEvent.click(canvas.getByRole('tab', { name: onglet }));

const copier = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(canvas.getByRole('button', { name: bouton }));

const personnaliserLeWebComponent = async (scenario: Scenario) => {
  const { canvas, userEvent } = scenario;
  await choisirLyon(scenario);
  await ouvrirLOnglet(scenario, 'Code à intégrer');
  await userEvent.click(canvas.getByRole('radio', { name: /Web component/ }));
  await userEvent.clear(canvas.getByRole('textbox', { name: 'Titre affiché dans la barre de navigation' }));
  await userEvent.type(canvas.getByRole('textbox', { name: 'Titre affiché dans la barre de navigation' }), 'Lieux de Lyon');
  await userEvent.type(canvas.getByRole('textbox', { name: 'Adresse de votre logo' }), 'https://lyon.fr/logo.png');
  await userEvent.click(canvas.getByRole('checkbox', { name: 'Utiliser ma couleur principale' }));
  fireEvent.input(canvas.getByLabelText('Couleur principale'), { target: { value: '#ffde00' } });
};

export const Vide: Story = { name: 'Sans adresse ni territoire' };

export const LienPret: Story = {
  name: 'Le lien d’une commune prêt à copier',
  play: async (scenario) => {
    await choisirLyon(scenario);
    await expect(scenario.canvas.getByText(LIEN_FILTRE_SUR_LYON)).toBeVisible();
  }
};

export const AdresseInvalide: Story = {
  name: 'Une adresse e-mail invalide est signalée en quittant le champ',
  tags: ['interaction'],
  play: async (scenario) => {
    await saisirLAdresse(scenario, 'camille');
    await scenario.userEvent.tab();

    await expect(scenario.canvas.getByText('Adresse e-mail invalide. Exemple : nom@domaine.fr')).toBeVisible();
  }
};

export const AdresseManquante: Story = {
  name: 'Sans adresse e-mail, le territoire choisi ne donne pas encore de code',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Département' }), '69');

    await expect(
      canvas.getByText("Renseignez votre adresse e-mail pour obtenir votre lien, votre code d'intégration ou votre QR code.")
    ).toBeVisible();
  }
};

export const TerritoireManquant: Story = {
  name: 'Sans territoire, l’adresse e-mail seule ne donne pas encore de code',
  tags: ['interaction'],
  play: async (scenario) => {
    await saisirLAdresse(scenario, EMAIL);

    await expect(
      scenario.canvas.getByText(
        "Sélectionnez un territoire pour obtenir votre lien, votre code d'intégration ou votre QR code."
      )
    ).toBeVisible();
  }
};

export const UneRegion: Story = {
  name: 'Choisir une région donne son lien',
  tags: ['interaction'],
  play: async (scenario) => {
    await saisirLAdresse(scenario, EMAIL);
    await choisirLEchelle(scenario, 'Région');
    await scenario.userEvent.selectOptions(scenario.canvas.getByRole('combobox', { name: 'Région' }), '84');

    await expect(scenario.canvas.getByText(/Territoire sélectionné/)).toHaveTextContent(
      'Territoire sélectionné : Auvergne-Rhône-Alpes'
    );
  }
};

export const UnDepartement: Story = {
  name: 'Choisir un département donne son lien',
  tags: ['interaction'],
  play: async (scenario) => {
    await saisirLAdresse(scenario, EMAIL);
    await scenario.userEvent.selectOptions(scenario.canvas.getByRole('combobox', { name: 'Département' }), '69');

    await expect(scenario.canvas.getByText(/Territoire sélectionné/)).toHaveTextContent('Territoire sélectionné : Rhône');
  }
};

export const UneCommune: Story = {
  name: 'Rechercher puis choisir une commune donne le lien de la vue filtrée',
  tags: ['interaction'],
  play: async (scenario) => {
    await choisirLyon(scenario);

    await expect(scenario.canvas.getByText(LIEN_FILTRE_SUR_LYON)).toBeVisible();
  }
};

export const VueCentree: Story = {
  name: 'La vue centrée retire le filtre du lien',
  tags: ['interaction'],
  play: async (scenario) => {
    await choisirLyon(scenario);
    await scenario.userEvent.click(scenario.canvas.getByRole('radio', { name: /Carte centrée sur le territoire/ }));

    await expect(scenario.canvas.getByText(LIEN_CENTRE_SUR_LYON)).toBeVisible();
  }
};

export const ChangerDEchelle: Story = {
  name: 'Changer d’échelle oublie le territoire choisi',
  tags: ['interaction'],
  play: async (scenario) => {
    await choisirLyon(scenario);
    await choisirLEchelle(scenario, 'Région');

    await expect(
      scenario.canvas.getByText(
        "Sélectionnez un territoire pour obtenir votre lien, votre code d'intégration ou votre QR code."
      )
    ).toBeVisible();
  }
};

export const UneIntercommunalite: Story = {
  name: 'Une intercommunalité se propose avec son nombre de communes',
  tags: ['interaction'],
  play: async (scenario) => {
    await rechercher(scenario, 'Intercommunalité', /^Intercommunalité \(/, 'Métropole');

    await expect(await scenario.canvas.findByRole('option', { name: /Métropole de Lyon/ })).toHaveTextContent('2 communes');
  }
};

export const AucunResultat: Story = {
  name: 'Une recherche sans résultat le signale',
  tags: ['interaction'],
  play: async (scenario) => {
    await rechercher(scenario, 'Commune', 'Commune', 'Zzz');

    await waitFor(() => expect(scenario.canvas.getByText('Aucun résultat')).toBeVisible());
  }
};

export const RechercheEnEchec: Story = {
  name: 'Une recherche en échec invite à réessayer',
  tags: ['interaction'],
  args: { source: sourceIndisponible },
  play: async (scenario) => {
    await rechercher(scenario, 'Commune', 'Commune', 'Lyo');

    await expect(await scenario.canvas.findByText('La recherche a échoué, veuillez réessayer.')).toBeVisible();
  }
};

export const CopierLeLien: Story = {
  name: 'Copier le lien envoie la demande d’intégration',
  tags: ['interaction'],
  play: async (scenario) => {
    await choisirLyon(scenario);
    await copier(scenario, 'Copier le lien');

    await expect(await screen.findByRole('tooltip')).toHaveTextContent('Copié !');
    await waitFor(() =>
      expect(recus(scenario.canvas, "Demandes d'intégration envoyées")).toEqual([
        {
          email: EMAIL,
          territoire: { type: 'commune', code: '69123', nom: 'Lyon' },
          vue: 'filtree',
          sortie: 'lien',
          lien: LIEN_FILTRE_SUR_LYON
        }
      ])
    );
  }
};

export const CopierLeLienDUneIntercommunalite: Story = {
  name: 'La demande pour une intercommunalité compte ses communes',
  tags: ['interaction'],
  play: async (scenario) => {
    await saisirLAdresse(scenario, EMAIL);
    await rechercher(scenario, 'Intercommunalité', /^Intercommunalité \(/, 'Métropole');
    await scenario.userEvent.click(await scenario.canvas.findByRole('option', { name: /Métropole de Lyon/ }));
    await copier(scenario, 'Copier le lien');

    await waitFor(() =>
      expect(recus(scenario.canvas, "Demandes d'intégration envoyées")).toMatchObject([
        { territoire: { type: 'epci', code: '200046977', nom: 'Métropole de Lyon', nombreCommunes: 2 } }
      ])
    );
  }
};

export const CopierLIframe: Story = {
  name: 'Copier l’iframe envoie son code avec la demande',
  tags: ['interaction'],
  play: async (scenario) => {
    await choisirLyon(scenario);
    await ouvrirLOnglet(scenario, 'Code à intégrer');
    await copier(scenario, 'Copier le code');

    await waitFor(() =>
      expect(recus(scenario.canvas, "Demandes d'intégration envoyées")).toEqual([
        {
          email: EMAIL,
          territoire: { type: 'commune', code: '69123', nom: 'Lyon' },
          vue: 'filtree',
          sortie: 'iframe',
          lien: LIEN_FILTRE_SUR_LYON,
          code: IFRAME_SUR_LYON
        }
      ])
    );
  }
};

export const PersonnaliserLeWebComponent: Story = {
  name: 'Choisir sa couleur principale l’affiche et l’écrit dans le code du web component',
  tags: ['interaction'],
  play: async (scenario) => {
    await personnaliserLeWebComponent(scenario);

    await expect(scenario.canvas.getByText('#ffde00')).toBeVisible();
    await expect(scenario.canvas.getByText(/<cartographie-inclusion-numerique/)).toHaveTextContent(
      /--color-primary: #ffde00;\s+--color-primary-content: #1e1e1e;[\s\S]*app-name="Lieux de Lyon"\s+logo-url="https:\/\/lyon\.fr\/logo\.png"/
    );
  }
};

export const CopierLeWebComponent: Story = {
  name: 'Copier le web component envoie sa personnalisation avec la demande',
  tags: ['interaction'],
  play: async (scenario) => {
    await personnaliserLeWebComponent(scenario);
    await copier(scenario, 'Copier le code');

    await waitFor(() =>
      expect(recus(scenario.canvas, "Demandes d'intégration envoyées")).toMatchObject([
        {
          sortie: 'web-component',
          personnalisation: { titre: 'Lieux de Lyon', logoUrl: 'https://lyon.fr/logo.png', couleurPrincipale: '#ffde00' }
        }
      ])
    );
  }
};

export const TitreParDefaut: Story = {
  name: 'Un titre vidé reprend le titre par défaut, sans couleur personnalisée',
  tags: ['interaction'],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario;
    await choisirLyon(scenario);
    await ouvrirLOnglet(scenario, 'Code à intégrer');
    await userEvent.click(canvas.getByRole('radio', { name: /Web component/ }));
    await userEvent.clear(canvas.getByRole('textbox', { name: 'Titre affiché dans la barre de navigation' }));
    await copier(scenario, 'Copier le code');

    await waitFor(() =>
      expect(recus(scenario.canvas, "Demandes d'intégration envoyées")).toMatchObject([
        { sortie: 'web-component', personnalisation: { titre: "Lieux d'inclusion numérique - Lyon", logoUrl: '' } }
      ])
    );
    await expect(recus(scenario.canvas, "Demandes d'intégration envoyées")).not.toMatchObject([
      { personnalisation: { couleurPrincipale: expect.anything() } }
    ]);
  }
};

export const TelechargerLeQrCode: Story = {
  name: 'Télécharger le QR code envoie la demande d’intégration',
  tags: ['interaction'],
  play: async (scenario) => {
    await choisirLyon(scenario);
    await ouvrirLOnglet(scenario, 'QR code');
    await expect(await scenario.canvas.findByRole('link', { name: 'Télécharger le QR code' })).toHaveAttribute(
      'download',
      'qr-code-auvergne-rhone-alpes-rhone.png'
    );
    await scenario.userEvent.click(scenario.canvas.getByRole('link', { name: 'Télécharger le QR code' }));

    await waitFor(() =>
      expect(recus(scenario.canvas, "Demandes d'intégration envoyées")).toMatchObject([{ sortie: 'qr-code' }])
    );
  }
};

export const EnvoiEnEchec: Story = {
  name: 'Un envoi en échec ne prive pas du code copié',
  tags: ['interaction'],
  args: { reponse: ENVOI_EN_ECHEC },
  play: async (scenario) => {
    await choisirLyon(scenario);
    await copier(scenario, 'Copier le lien');

    await expect(await screen.findByRole('tooltip')).toHaveTextContent('Copié !');
    await waitFor(() => expect(recus(scenario.canvas, "Demandes d'intégration envoyées")).toHaveLength(1));
  }
};

export const PersonnalisationTropLongue: Story = {
  name: 'Une adresse de logo trop longue est signalée et le code ne se copie pas',
  tags: ['interaction'],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario;
    await personnaliserLeWebComponent(scenario);
    await userEvent.click(canvas.getByRole('textbox', { name: 'Adresse de votre logo' }));
    await userEvent.paste('a'.repeat(2000));

    await expect(canvas.getByRole('textbox', { name: 'Adresse de votre logo' })).toHaveAccessibleDescription(
      'L’adresse du logo ne doit pas dépasser 2 000 caractères'
    );
    await expect(canvas.getByRole('textbox', { name: 'Titre affiché dans la barre de navigation' })).toBeValid();
    await expect(canvas.getByRole('button', { name: 'Copier le code' })).toBeDisabled();
  }
};

export const ChaqueCopie: Story = {
  name: 'Chaque copie envoie sa demande, la fréquence des messages à l’équipe étant limitée par le serveur',
  tags: ['interaction'],
  play: async (scenario) => {
    await choisirLyon(scenario);
    await copier(scenario, 'Copier le lien');
    await copier(scenario, 'Copier le lien');
    await ouvrirLOnglet(scenario, 'Code à intégrer');
    await copier(scenario, 'Copier le code');

    await waitFor(() =>
      expect(recus(scenario.canvas, "Demandes d'intégration envoyées")).toMatchObject([
        { sortie: 'lien' },
        { sortie: 'lien' },
        { sortie: 'iframe' }
      ])
    );
  }
};

export const AucunResultatAnnonce: Story = {
  name: 'Une recherche sans résultat est annoncée',
  tags: ['interaction'],
  play: async (scenario) => {
    await rechercher(scenario, 'Commune', 'Commune', 'Zzz');

    await waitFor(() =>
      expect(scenario.canvas.getAllByRole('status').map(({ textContent }) => textContent)).toContain('Aucun résultat')
    );
  }
};
