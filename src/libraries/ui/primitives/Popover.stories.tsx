import { Trigger } from '@arckit/daisyui/primitives-client';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen } from 'storybook/test';
import { Popover } from './Popover';

const meta: Meta<typeof Popover> = {
  title: 'Librairies/UI/Primitives/Fenêtre surgissante',
  component: Popover,
  decorators: [
    (Story) => (
      <div className='h-64 p-4'>
        <Story />
      </div>
    )
  ],
  args: {
    label: 'Filtrer par besoins',
    color: 'btn-primary',
    kind: 'btn-outline',
    contentClassName: 'w-80 p-6 mt-2',
    trigger: <Trigger>Besoins</Trigger>,
    children: <p>Choisissez un ou plusieurs besoins.</p>
  }
};

export default meta;

type Story = StoryObj<typeof Popover>;

export const Fermee: Story = { name: 'Fermée' };

export const Ouverte: Story = {
  name: 'Ouvrir la fenêtre la nomme pour les lecteurs d’écran',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Besoins' }));

    await expect(await screen.findByRole('dialog', { name: 'Filtrer par besoins' })).toBeVisible();
  }
};
