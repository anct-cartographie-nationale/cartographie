import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { BesoinsFilters } from './BesoinsFilters.slot';

const meta: Meta<typeof BesoinsFilters> = {
  title: 'Filtres/Besoins',
  component: BesoinsFilters,
  parameters: { adresses: '' }
};

export default meta;

type Story = StoryObj<typeof BesoinsFilters>;

export const Ferme: Story = { name: 'Fermé' };

export const Ouvert: Story = {
  name: 'Ouvert',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Besoins' }));
  }
};

export const DejaFiltre: Story = {
  name: 'Déjà filtré par deux besoins',
  parameters: { adresses: '?services=Aide aux démarches administratives,Utilisation sécurisée du numérique' }
};

export const ChoisirUnBesoin: Story = {
  name: 'Choisir un besoin puis fermer filtre la liste par ce besoin',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Besoins' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Aide aux démarches administratives' }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(canvas.getByLabelText('Adresse de la page').textContent).toBe('?services=Aide+aux+démarches+administratives')
    );
  }
};

export const RetirerUnBesoin: Story = {
  name: 'Décocher le dernier besoin retire le filtre',
  tags: ['interaction'],
  parameters: { adresses: '?services=Aide aux démarches administratives' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Besoins/ }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Aide aux démarches administratives' }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(canvas.getByLabelText('Adresse de la page').textContent).toBe(''));
  }
};

export const ValiderSansChangement: Story = {
  name: 'Valider des besoins inchangés ne recharge pas la page',
  tags: ['interaction'],
  parameters: { adresses: '?services=Aide aux démarches administratives' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Besoins/ }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Utilisation sécurisée du numérique' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Utilisation sécurisée du numérique' }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(canvas.getByLabelText('Adresse de la page').textContent).toBe('?services=Aide aux démarches administratives')
    );
  }
};

export const AuClavier: Story = {
  name: 'Au clavier, Espace coche un choix, Échap filtre et rend le focus au bouton',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Besoins' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getAllByRole('checkbox')[0]).toHaveFocus());
    await userEvent.keyboard(' ');
    await expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(canvas.getByRole('button', { name: /Besoins/ })).toHaveFocus());
    await waitFor(() => expect(canvas.getByLabelText('Adresse de la page').textContent).not.toBe(''));
  }
};
