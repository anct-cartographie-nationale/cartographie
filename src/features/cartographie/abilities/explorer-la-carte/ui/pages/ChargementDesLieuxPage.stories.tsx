import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ChargementDesLieuxPage } from './ChargementDesLieuxPage';

const meta: Meta<typeof ChargementDesLieuxPage> = {
  title: 'Pages/Cartographie/Chargement des lieux',
  component: ChargementDesLieuxPage
};

export default meta;

type Story = StoryObj<typeof ChargementDesLieuxPage>;

export const ParDefaut: Story = { name: 'Par défaut' };
