import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Skeleton } from './Skeleton';

const meta: Meta<typeof Skeleton> = {
  title: 'Librairies/UI/Primitives/Squelette',
  component: Skeleton,
  args: { className: 'h-6 w-64' }
};

export default meta;

type Story = StoryObj<typeof Skeleton>;

export const ParDefaut: Story = { name: 'Par défaut' };
