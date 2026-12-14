import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SittingAtATableIcon } from './SittingAtATableIcon';

const meta: Meta<typeof SittingAtATableIcon> = {
  title: 'Librairies/UI/Pictogrammes/Personne assise à une table',
  component: SittingAtATableIcon
};

export default meta;

type Story = StoryObj<typeof SittingAtATableIcon>;

export const ParDefaut: Story = { name: 'Par défaut' };
