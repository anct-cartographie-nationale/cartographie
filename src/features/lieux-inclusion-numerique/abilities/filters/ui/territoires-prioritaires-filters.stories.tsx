import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TerritoiresPrioritairesFilters } from './territoires-prioritaires-filters';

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
