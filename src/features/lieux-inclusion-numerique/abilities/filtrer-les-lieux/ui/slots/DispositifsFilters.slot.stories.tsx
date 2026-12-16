import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { DispositifsFilters } from './DispositifsFilters.slot';

const meta: Meta<typeof DispositifsFilters> = {
  title: 'Filtres/Dispositifs',
  component: DispositifsFilters,
  parameters: { adresses: '' }
};

export default meta;

type Story = StoryObj<typeof DispositifsFilters>;

export const Ferme: Story = { name: 'Fermé' };

export const Ouvert: Story = {
  name: 'Ouvert',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Dispositifs' }));
  }
};

export const Choisir: Story = {
  name: 'Choisir un dispositif puis fermer filtre la liste',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Dispositifs' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'France Services' }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(canvas.getByLabelText('Adresse de la page').textContent).toBe('?dispositif_programmes_nationaux=France+Services')
    );
  }
};

export const Retirer: Story = {
  name: 'Décocher la dernière valeur retire le filtre',
  tags: ['interaction'],
  parameters: { adresses: '?dispositif_programmes_nationaux=France Services' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Dispositifs/ }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'France Services' }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(canvas.getByLabelText('Adresse de la page').textContent).toBe(''));
  }
};

export const AuClavier: Story = {
  name: 'Au clavier, Espace coche un choix, Échap filtre et rend le focus au bouton',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Dispositifs' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getAllByRole('checkbox')[0]).toHaveFocus());
    await userEvent.keyboard(' ');
    await expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(canvas.getByRole('button', { name: /Dispositifs/ })).toHaveFocus());
    await waitFor(() => expect(canvas.getByLabelText('Adresse de la page').textContent).not.toBe(''));
  }
};
