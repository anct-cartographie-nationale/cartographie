import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MapSkeleton } from './map.skeleton';

const meta: Meta<typeof MapSkeleton> = {
  title: 'Librairies/UI/Blocs/Chargement/Carte',
  component: MapSkeleton,
  decorators: [
    (Story) => (
      <div className='h-80'>
        <Story />
      </div>
    )
  ]
};

export default meta;

type Story = StoryObj<typeof MapSkeleton>;

export const ParDefaut: Story = { name: 'Par défaut' };
