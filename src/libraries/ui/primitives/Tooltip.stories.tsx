import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen } from 'storybook/test';
import { Tooltip } from './Tooltip';

const meta: Meta<typeof Tooltip> = {
  title: 'Librairies/UI/Primitives/Infobulle',
  component: Tooltip,
  decorators: [
    (Story) => (
      <div className='h-48 p-8'>
        <Story />
      </div>
    )
  ],
  args: {
    content: 'Lieu labellisé par l’État',
    children: (
      <button type='button' className='btn'>
        France services
      </button>
    )
  }
};

export default meta;

type Story = StoryObj<typeof Tooltip>;

export const Fermee: Story = { name: 'Fermée' };

export const OuverteAuToucher: Story = {
  name: 'Toucher le déclencheur ouvre l’infobulle',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'France services' }));

    await expect(await screen.findByRole('tooltip')).toHaveTextContent('Lieu labellisé par l’État');
  }
};
