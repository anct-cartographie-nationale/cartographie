import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { SkipLinks } from './SkipLinks';
import { defaultSkipLinks } from './skip-links';

const meta: Meta<typeof SkipLinks> = {
  title: 'Librairies/UI/Blocs/Liens d’évitement/Liens',
  component: SkipLinks,
  args: { links: defaultSkipLinks }
};

export default meta;

type Story = StoryObj<typeof SkipLinks>;

export const ParDefaut: Story = { name: 'Par défaut' };

export const AuClavier: Story = {
  name: 'Les liens d’évitement s’affichent au clavier',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    const [premierLien] = canvas.getAllByRole('link');
    await expect(premierLien).toHaveFocus();
    await expect(canvas.getByRole('navigation', { name: 'Liens de navigation rapide' }).clientWidth).toBeGreaterThan(1);
  }
};
