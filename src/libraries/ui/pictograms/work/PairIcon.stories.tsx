import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PairIcon } from './PairIcon';

const meta: Meta<typeof PairIcon> = {
  title: 'Librairies/UI/Pictogrammes/Binôme',
  component: PairIcon
};

export default meta;

type Story = StoryObj<typeof PairIcon>;

export const ParDefaut: Story = { name: 'Par défaut' };
