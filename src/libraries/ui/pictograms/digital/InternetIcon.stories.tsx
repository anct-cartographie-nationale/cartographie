import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { InternetIcon } from './InternetIcon';

const meta: Meta<typeof InternetIcon> = {
  title: 'Librairies/UI/Pictogrammes/Internet',
  component: InternetIcon
};

export default meta;

type Story = StoryObj<typeof InternetIcon>;

export const ParDefaut: Story = { name: 'Par défaut' };
