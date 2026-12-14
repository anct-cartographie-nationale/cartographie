import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RepubliqueFrancaiseLogo } from './republique-francaise.logo';

const meta: Meta<typeof RepubliqueFrancaiseLogo> = {
  title: 'Librairies/UI/Logos/République française',
  component: RepubliqueFrancaiseLogo
};

export default meta;

type Story = StoryObj<typeof RepubliqueFrancaiseLogo>;

export const ParDefaut: Story = { name: 'Par défaut' };
