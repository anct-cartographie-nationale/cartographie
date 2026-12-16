import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { TerritoiresPrioritairesFilters } from './TerritoiresPrioritairesFilters.slot';

const meta: Meta<typeof TerritoiresPrioritairesFilters> = {
  title: 'Filtres/Territoires prioritaires',
  component: TerritoiresPrioritairesFilters,
  parameters: { adresses: '' }
};

export default meta;

type Story = StoryObj<typeof TerritoiresPrioritairesFilters>;

export const Ferme: Story = { name: 'Fermé' };

export const Ouvert: Story = {
  name: 'Ouvert',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Territoires prioritaires' }));
  }
};

export const Choisir: Story = {
  name: 'Choisir un territoire prioritaire puis fermer filtre la liste',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Territoires prioritaires' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: /QPV/ }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(canvas.getByLabelText('Adresse de la page').textContent).toBe('?autres_formations_labels=QPV'));
  }
};

export const Retirer: Story = {
  name: 'Décocher la dernière valeur retire le filtre',
  tags: ['interaction'],
  parameters: { adresses: '?autres_formations_labels=QPV' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Territoires prioritaires/ }));
    await userEvent.click(await screen.findByRole('checkbox', { name: /QPV/ }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(canvas.getByLabelText('Adresse de la page').textContent).toBe(''));
  }
};

export const AuClavier: Story = {
  name: 'Au clavier, Espace coche un choix, Échap filtre et rend le focus au bouton',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Territoires prioritaires' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getAllByRole('checkbox')[0]).toHaveFocus());
    await userEvent.keyboard(' ');
    await expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(canvas.getByRole('button', { name: /Territoires prioritaires/ })).toHaveFocus());
    await waitFor(() => expect(canvas.getByLabelText('Adresse de la page').textContent).not.toBe(''));
  }
};
