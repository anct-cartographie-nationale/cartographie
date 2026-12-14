import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CarteSansTuiles } from './carte-sans-tuiles';

const meta: Meta<typeof CarteSansTuiles> = {
  title: 'Librairies/UI/Carte/Carte sans tuiles',
  component: CarteSansTuiles,
  args: { children: null }
};

export default meta;

type Story = StoryObj<typeof CarteSansTuiles>;

export const Vide: Story = { name: 'Vide' };
