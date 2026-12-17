import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useMemo } from 'react';
import { expect, screen, waitFor } from 'storybook/test';
import { provide } from '@/libraries/injection';
import { actionTemoin, recus } from '@/libraries/temoin';
import { Recus } from '@/libraries/temoin/components';
import { type EchecDEnvoyerUnMessage, ENVOYER_UN_MESSAGE_ACTION } from '../../action/envoyer-un-message.key';
import { ContactAction } from './ContactAction.slot';

type Reponse = { success: true; data: undefined } | { success: false; error: EchecDEnvoyerUnMessage };

const ENVOI_REUSSI: Reponse = { success: true, data: undefined };

const ENVOI_EN_ECHEC: Reponse = { success: false, error: 'internal-error' };

const ContactTemoin = ({ reponse, delaiEnMs }: { reponse: Reponse; delaiEnMs?: number }) => {
  const envoi = useMemo(() => actionTemoin<unknown, Reponse>(reponse, delaiEnMs), [reponse, delaiEnMs]);
  provide(ENVOYER_UN_MESSAGE_ACTION, envoi.action);

  return (
    <div className='p-4'>
      <ContactAction color='btn-primary'>Nous contacter</ContactAction>
      <Recus de={envoi} libelle='Messages envoyés' />
    </div>
  );
};

const ContactHorsLigne = () => {
  provide(ENVOYER_UN_MESSAGE_ACTION, () => Promise.reject(new TypeError('Failed to fetch')));

  return (
    <div className='p-4'>
      <ContactAction color='btn-primary'>Nous contacter</ContactAction>
    </div>
  );
};

const meta: Meta<typeof ContactTemoin> = {
  title: 'Contact/Envoyer un message',
  component: ContactTemoin,
  args: { reponse: ENVOI_REUSSI }
};

export default meta;

type Story = StoryObj<typeof ContactTemoin>;

type Scenario = Parameters<NonNullable<Story['play']>>[0];

const ouvrirLeFormulaire = async ({ canvas, userEvent }: Scenario) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Nous contacter' }));
  await screen.findByRole('heading', { name: "Vous avez une question ou besoin d'aide ?" });
};

const remplirLeFormulaire = async ({ userEvent }: Scenario) => {
  await userEvent.type(screen.getByLabelText(/Prénom/), 'Camille');
  await userEvent.type(screen.getByLabelText(/^Nom/), 'Exemple');
  await userEvent.type(screen.getByLabelText(/Adresse e-mail/), 'camille@example.fr');
  await userEvent.selectOptions(screen.getByLabelText(/Statut/), 'Usager');
  await userEvent.selectOptions(screen.getByLabelText(/Type de demande/), 'Renseignements sur un lieu');
  await userEvent.type(screen.getByLabelText(/Description/), 'Les horaires ont changé.');
};

const envoyer = ({ userEvent }: Scenario) => userEvent.click(screen.getByRole('button', { name: 'Envoyer' }));

export const Ferme: Story = { name: 'Fermé' };

export const Ouvert: Story = {
  name: 'Ouvert',
  play: ouvrirLeFormulaire
};

export const MessageEnvoye: Story = {
  name: 'Un message complet est envoyé et confirmé',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);
    await remplirLeFormulaire(scenario);
    await envoyer(scenario);

    await expect(await screen.findByText('Votre message a bien été envoyé.')).toBeVisible();
    await expect(recus(scenario.canvas, 'Messages envoyés')).toEqual([
      {
        prenom: 'Camille',
        nom: 'Exemple',
        email: 'camille@example.fr',
        statut: 'Usager',
        pageUrl: '',
        typeDemande: 'Renseignements sur un lieu',
        description: 'Les horaires ont changé.'
      }
    ]);
  }
};

export const ChampsObligatoires: Story = {
  name: 'Un message incomplet n’est pas envoyé et les champs manquants sont signalés',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);
    await envoyer(scenario);

    await expect(await screen.findByText('Le champ prénom est obligatoire')).toBeVisible();
    await expect(screen.getByText('Adresse e-mail invalide. Exemple : nom@domaine.fr')).toBeVisible();
    await expect(recus(scenario.canvas, 'Messages envoyés')).toEqual([]);
  }
};

export const DescriptionTropLongue: Story = {
  name: 'Une description trop longue est signalée sous son champ et n’est pas envoyée',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);
    await remplirLeFormulaire(scenario);
    await scenario.userEvent.click(screen.getByLabelText(/Description/));
    await scenario.userEvent.paste('a'.repeat(5000));
    await envoyer(scenario);

    await expect(await screen.findByText('La description ne doit pas dépasser 5 000 caractères')).toBeVisible();
    await expect(screen.getByLabelText(/Description/)).toHaveAccessibleDescription(
      'La description ne doit pas dépasser 5 000 caractères'
    );
    await expect(recus(scenario.canvas, 'Messages envoyés')).toEqual([]);
  }
};

export const EnvoiEnCours: Story = {
  name: 'Pendant l’envoi du message, le bouton dit que l’envoi est en cours',
  tags: ['interaction'],
  args: { delaiEnMs: 1000 },
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);
    await remplirLeFormulaire(scenario);
    await envoyer(scenario);

    await expect(await screen.findByRole('button', { name: 'Envoi en cours' })).toBeDisabled();
    await expect(await screen.findByText('Votre message a bien été envoyé.', undefined, { timeout: 5000 })).toBeVisible();
  }
};

export const EnvoiEnEchec: Story = {
  name: 'Un échec de l’envoi est signalé',
  tags: ['interaction'],
  args: { reponse: ENVOI_EN_ECHEC },
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);
    await remplirLeFormulaire(scenario);
    await envoyer(scenario);

    await expect(
      await screen.findByText("Une erreur est survenue lors de l'envoi de votre message. Veuillez réessayer.")
    ).toBeVisible();
  }
};

export const ReseauCoupe: Story = {
  name: 'Une coupure du réseau pendant l’envoi est signalée et la saisie est conservée',
  tags: ['interaction'],
  render: () => <ContactHorsLigne />,
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);
    await remplirLeFormulaire(scenario);
    await envoyer(scenario);

    await expect(
      await screen.findByText("Une erreur est survenue lors de l'envoi de votre message. Veuillez réessayer.")
    ).toBeVisible();
    await expect(screen.getByLabelText(/Description/)).toHaveValue('Les horaires ont changé.');
  }
};

export const Annuler: Story = {
  name: 'Annuler ferme le formulaire sans rien envoyer',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);
    await remplirLeFormulaire(scenario);
    await scenario.userEvent.click(screen.getByRole('button', { name: 'Annuler' }));

    await expect(screen.queryByRole('heading', { name: "Vous avez une question ou besoin d'aide ?" })).not.toBeInTheDocument();
    await expect(recus(scenario.canvas, 'Messages envoyés')).toEqual([]);
  }
};

const boutonDOuverture = ({ canvas }: Scenario) => canvas.getByRole('button', { name: 'Nous contacter' });

export const FenetreNommee: Story = {
  name: 'La fenêtre du message porte le nom de son titre et prend le focus',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);

    const fenetre = await screen.findByRole('dialog', { name: "Vous avez une question ou besoin d'aide ?" });
    await expect(fenetre).toContainElement(document.activeElement as HTMLElement);
  }
};

export const AnnulerRendLeFocus: Story = {
  name: 'Annuler rend le focus au bouton qui a ouvert la fenêtre',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);
    await scenario.userEvent.click(screen.getByRole('button', { name: 'Annuler' }));

    await waitFor(() => expect(boutonDOuverture(scenario)).toHaveFocus());
  }
};

export const EnvoyerRendLeFocus: Story = {
  name: 'Un message envoyé ferme la fenêtre et rend le focus au bouton qui l’a ouverte',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);
    await remplirLeFormulaire(scenario);
    await envoyer(scenario);

    await waitFor(() => expect(boutonDOuverture(scenario)).toHaveFocus());
  }
};

export const PremierChampEnErreur: Story = {
  name: 'Un envoi incomplet mène au premier champ en erreur, décrit par son message',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);
    await scenario.userEvent.type(screen.getByLabelText(/Prénom/), 'Camille');
    await envoyer(scenario);

    await waitFor(() => expect(screen.getByLabelText(/^Nom/)).toHaveFocus());
    await expect(screen.getByLabelText(/^Nom/)).toBeInvalid();
    await expect(screen.getByLabelText(/^Nom/)).toHaveAccessibleDescription('Le champ nom est obligatoire');
    await expect(screen.getByLabelText(/Prénom/)).toBeValid();
  }
};

export const EchecAnnonce: Story = {
  name: 'Un échec de l’envoi est annoncé comme une alerte',
  tags: ['interaction'],
  args: { reponse: ENVOI_EN_ECHEC },
  play: async (scenario) => {
    await ouvrirLeFormulaire(scenario);
    await remplirLeFormulaire(scenario);
    await envoyer(scenario);

    await expect(await screen.findByRole('alert')).toHaveTextContent(
      "Une erreur est survenue lors de l'envoi de votre message. Veuillez réessayer."
    );
  }
};
