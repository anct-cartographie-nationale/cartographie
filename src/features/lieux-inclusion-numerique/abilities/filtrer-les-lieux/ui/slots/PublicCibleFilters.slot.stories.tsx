import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { PublicCibleFilters } from './PublicCibleFilters.slot';

const meta: Meta<typeof PublicCibleFilters> = {
  title: 'Filtres/Public cible',
  component: PublicCibleFilters,
  parameters: { adresses: '' }
};

export default meta;

type Story = StoryObj<typeof PublicCibleFilters>;

export const Ferme: Story = { name: 'Fermé' };

export const Ouvert: Story = {
  name: 'Ouvert',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Public cible' }));
  }
};

export const Choisir: Story = {
  name: 'Choisir un public puis fermer filtre la liste',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Public cible' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Seniors' }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(canvas.getByLabelText('Adresse de la page').textContent).toBe('?publics_specifiquement_adresses=Seniors')
    );
  }
};

export const Retirer: Story = {
  name: 'Décocher la dernière valeur retire le filtre',
  tags: ['interaction'],
  parameters: { adresses: '?publics_specifiquement_adresses=Seniors' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Public cible/ }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Seniors' }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(canvas.getByLabelText('Adresse de la page').textContent).toBe(''));
  }
};

export const AuClavier: Story = {
  name: 'Au clavier, Espace coche un choix, Échap filtre et rend le focus au bouton',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Public cible' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getAllByRole('checkbox')[0]).toHaveFocus());
    await userEvent.keyboard(' ');
    await expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(canvas.getByRole('button', { name: /Public cible/ })).toHaveFocus());
    await waitFor(() => expect(canvas.getByLabelText('Adresse de la page').textContent).not.toBe(''));
  }
};
