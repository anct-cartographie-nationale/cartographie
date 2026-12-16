import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { DisponibiliteFilters } from './DisponibiliteFilters.slot';

const meta: Meta<typeof DisponibiliteFilters> = {
  title: 'Filtres/Disponibilité',
  component: DisponibiliteFilters,
  parameters: { adresses: '' },
  args: { sources: ['Coop numérique', 'France services'] }
};

export default meta;

type Story = StoryObj<typeof DisponibiliteFilters>;

export const Ferme: Story = { name: 'Fermé' };

export const Ouvert: Story = {
  name: 'Ouvert',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Disponibilité' }));
  }
};

export const ChoisirLaGratuiteEtUneSource: Story = {
  name: 'Choisir la gratuité et une source filtre la liste par les deux',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Disponibilité' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Gratuit' }));
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Source de données' }), 'France services');
    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(canvas.getByLabelText('Adresse de la page').textContent).toBe('?frais_a_charge=Gratuit&source=France+services')
    );
  }
};

export const OuvertActuellement: Story = {
  name: 'Choisir les lieux ouverts filtre sur l’heure courante, au quart d’heure',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Disponibilité' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Ouvert actuellement' }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(canvas.getByLabelText('Adresse de la page').textContent).toBe('?ouvert_actuellement=2026-06-15T08:00:00.000Z')
    );
  }
};

export const AuClavier: Story = {
  name: 'Au clavier, Espace coche un choix, Échap filtre et rend le focus au bouton',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Disponibilité' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getAllByRole('checkbox')[0]).toHaveFocus());
    await userEvent.keyboard(' ');
    await expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(canvas.getByRole('button', { name: /Disponibilité/ })).toHaveFocus());
    await waitFor(() => expect(canvas.getByLabelText('Adresse de la page').textContent).not.toBe(''));
  }
};
