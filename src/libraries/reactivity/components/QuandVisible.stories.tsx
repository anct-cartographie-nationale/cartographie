import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { QuandVisible } from './QuandVisible';

const meta: Meta<typeof QuandVisible> = {
  title: 'Librairies/Réactivité/Quand visible',
  component: QuandVisible,
  args: { enAttente: <p>Pas encore affichée</p>, children: <p>Carte chargée</p> }
};

export default meta;

type Story = StoryObj<typeof QuandVisible>;

export const ZoneVisible: Story = {
  name: 'Zone visible',
  tags: ['interaction'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText('Carte chargée')).toBeVisible();
  }
};

export const ZoneHorsDeLEcran: Story = {
  name: 'Zone hors de l’écran',
  tags: ['interaction'],
  decorators: [
    (Story) => (
      <div className='flex overflow-hidden w-80'>
        <p className='w-full shrink-0'>Liste des lieux</p>
        <div className='w-full shrink-0'>
          <Story />
        </div>
      </div>
    )
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText('Pas encore affichée')).toBeInTheDocument();
    await expect(canvas.queryByText('Carte chargée')).not.toBeInTheDocument();
  }
};
