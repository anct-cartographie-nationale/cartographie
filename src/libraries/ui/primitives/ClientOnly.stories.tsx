import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ClientOnly } from './ClientOnly';

const meta: Meta<typeof ClientOnly> = {
  title: 'Librairies/UI/Primitives/Contenu du navigateur',
  component: ClientOnly,
  args: { children: <p>Affiché seulement dans le navigateur</p> }
};

export default meta;

type Story = StoryObj<typeof ClientOnly>;

export const DansLeNavigateur: Story = { name: 'Dans le navigateur' };
