import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useMemo } from 'react';
import { expect, screen, waitFor } from 'storybook/test';
import { provide } from '@/libraries/injection';
import { actionTemoin, recus } from '@/libraries/temoin';
import { Recus } from '@/libraries/temoin/components';
import { type EchecDeSignalerUneErreur, SIGNALER_UNE_ERREUR_ACTION } from '../../action/signaler-une-erreur.key';
import { EditLieuAction } from './EditLieuAction.slot';

type Reponse = { success: true; data: undefined } | { success: false; error: EchecDeSignalerUneErreur };

const ENVOI_REUSSI: Reponse = { success: true, data: undefined };

const ENVOI_EN_ECHEC: Reponse = { success: false, error: 'internal-error' };

const SignalementTemoin = ({ reponse, delaiEnMs }: { reponse: Reponse; delaiEnMs?: number }) => {
  const signalement = useMemo(() => actionTemoin<unknown, Reponse>(reponse, delaiEnMs), [reponse, delaiEnMs]);
  provide(SIGNALER_UNE_ERREUR_ACTION, signalement.action);

  return (
    <div className='p-4'>
      <EditLieuAction
        lieuId='mediatheque-de-bourges'
        lieuNom='Médiathèque de Bourges'
        lieuUrl='https://cartographie.example.fr/centre-val-de-loire/cher/lieux/mediatheque-de-bourges'
      />
      <Recus de={signalement} libelle='Signalements envoyés' />
    </div>
  );
};

const meta: Meta<typeof SignalementTemoin> = {
  title: 'Contact/Modifier ou signaler une erreur sur un lieu',
  component: SignalementTemoin,
  args: { reponse: ENVOI_REUSSI }
};

export default meta;

type Story = StoryObj<typeof SignalementTemoin>;

type Scenario = Parameters<NonNullable<Story['play']>>[0];

const ouvrirLeSignalement = async ({ canvas, userEvent }: Scenario) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Modifier les informations de ce lieu' }));
  await userEvent.click(await screen.findByRole('button', { name: 'Signaler une erreur' }));
};

export const Ferme: Story = { name: 'Fermé' };

export const Choix: Story = {
  name: 'Les choix pour modifier le lieu',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Modifier les informations de ce lieu' }));
  }
};

const remplirLeSignalement = async ({ userEvent }: Scenario) => {
  await userEvent.click(await screen.findByRole('checkbox', { name: 'Horaires d’ouverture' }));
  await userEvent.type(screen.getByLabelText('Précisez l’erreur'), 'Fermé le samedi depuis septembre.');
};

const envoyer = ({ userEvent }: Scenario) => userEvent.click(screen.getByRole('button', { name: 'Envoyer le signalement' }));

export const SignalementEnvoye: Story = {
  name: 'Un signalement est envoyé avec le lieu concerné',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeSignalement(scenario);
    await remplirLeSignalement(scenario);
    await envoyer(scenario);

    await expect(await screen.findByText('Votre signalement a bien été envoyé.')).toBeVisible();
    await expect(recus(scenario.canvas, 'Signalements envoyés')).toEqual([
      {
        lieuNom: 'Médiathèque de Bourges',
        lieuUrl: 'https://cartographie.example.fr/centre-val-de-loire/cher/lieux/mediatheque-de-bourges',
        informations: ['Horaires d’ouverture'],
        precision: 'Fermé le samedi depuis septembre.',
        email: ''
      }
    ]);
  }
};

export const SansInformation: Story = {
  name: 'Un signalement sans information inexacte n’est pas envoyé',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeSignalement(scenario);
    await scenario.userEvent.click(await screen.findByRole('button', { name: 'Envoyer le signalement' }));

    await expect(await screen.findByText('Sélectionnez au moins une information inexacte')).toBeVisible();
    await expect(recus(scenario.canvas, 'Signalements envoyés')).toEqual([]);
  }
};

export const EnvoiEnCours: Story = {
  name: 'Pendant l’envoi du signalement, le bouton dit que l’envoi est en cours',
  tags: ['interaction'],
  args: { delaiEnMs: 1000 },
  play: async (scenario) => {
    await ouvrirLeSignalement(scenario);
    await remplirLeSignalement(scenario);
    await envoyer(scenario);

    await expect(await screen.findByRole('button', { name: 'Envoi en cours' })).toBeDisabled();
    await expect(await screen.findByText('Votre signalement a bien été envoyé.', undefined, { timeout: 5000 })).toBeVisible();
  }
};

export const EnvoiEnEchec: Story = {
  name: 'Un échec de l’envoi du signalement est signalé',
  tags: ['interaction'],
  args: { reponse: ENVOI_EN_ECHEC },
  play: async (scenario) => {
    await ouvrirLeSignalement(scenario);
    await remplirLeSignalement(scenario);
    await envoyer(scenario);

    await expect(
      await screen.findByText('Une erreur est survenue lors de l’envoi de votre signalement. Veuillez réessayer.')
    ).toBeVisible();
  }
};

export const Retour: Story = {
  name: 'Retour revient aux choix sans rien envoyer',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeSignalement(scenario);
    await remplirLeSignalement(scenario);
    await scenario.userEvent.click(screen.getByRole('button', { name: 'Retour' }));

    await expect(await screen.findByRole('heading', { name: 'Modifier les informations de ce lieu' })).toBeVisible();
    await expect(recus(scenario.canvas, 'Signalements envoyés')).toEqual([]);
  }
};

export const FermerRendLeFocus: Story = {
  name: 'Fermer la fenêtre rend le focus au bouton qui l’a ouverte',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Modifier les informations de ce lieu' }));
    await screen.findByRole('dialog', { name: 'Modifier les informations de ce lieu' });
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }));

    await waitFor(() => expect(canvas.getByRole('button', { name: 'Modifier les informations de ce lieu' })).toHaveFocus());
  }
};

export const SignalerPlaceLeFocus: Story = {
  name: 'Signaler une erreur place le focus sur le premier champ, Retour le rend au bouton',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeSignalement(scenario);

    await waitFor(() => expect(screen.getAllByRole('checkbox')[0]).toHaveFocus());

    await scenario.userEvent.click(screen.getByRole('button', { name: 'Retour' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'Signaler une erreur' })).toHaveFocus());
  }
};

export const PremierChampEnErreur: Story = {
  name: 'Un signalement incomplet mène à la première information à cocher',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLeSignalement(scenario);
    await envoyer(scenario);

    await waitFor(() => expect(screen.getAllByRole('checkbox')[0]).toHaveFocus());
    await expect(screen.getAllByRole('checkbox')[0]).toHaveAccessibleDescription(
      'Sélectionnez au moins une information inexacte'
    );
  }
};
