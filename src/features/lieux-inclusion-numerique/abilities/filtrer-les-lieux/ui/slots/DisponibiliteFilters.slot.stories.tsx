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
