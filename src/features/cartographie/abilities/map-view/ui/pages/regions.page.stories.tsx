import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { regions } from '@/libraries/collectivites';
import { provide } from '@/libraries/injection';
import { MAP_CONFIG } from '@/shared/injection';
import { RegionsPage } from './regions.page';

const meta: Meta<typeof RegionsPage> = {
  title: 'Pages/Cartographie/Régions',
  component: RegionsPage,
  decorators: [
    (Story) => {
      provide(MAP_CONFIG, {});
      return <Story />;
    }
  ],
  args: { regions, totalLieux: 12_345 }
};

export default meta;

type Story = StoryObj<typeof RegionsPage>;

export const Toutes: Story = { name: 'Toutes les régions' };
