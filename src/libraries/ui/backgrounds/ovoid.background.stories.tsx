import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { OvoidBackground } from './ovoid.background';

const meta: Meta<typeof OvoidBackground> = {
  title: 'Librairies/UI/Fonds/Ovoïde',
  component: OvoidBackground
};

export default meta;

type Story = StoryObj<typeof OvoidBackground>;

export const ParDefaut: Story = { name: 'Par défaut' };
