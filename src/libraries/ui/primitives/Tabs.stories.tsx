import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { Tabs } from './Tabs';

type Format = 'lien' | 'code' | 'qr-code';

const ChoixDUnFormat = () => {
  const [format, setFormat] = useState<Format>('lien');

  return (
    <div className='p-4'>
      <Tabs
        label='Format'
        value={format}
        onChange={setFormat}
        tabs={[
          { value: 'lien', label: 'Lien', content: <p>Un lien à partager.</p> },
          { value: 'code', label: 'Code', content: <p>Un code à coller.</p> },
          { value: 'qr-code', label: 'QR code', content: <p>Une image à imprimer.</p> }
        ]}
      />
    </div>
  );
};

const meta: Meta<typeof ChoixDUnFormat> = {
  title: 'Librairies/UI/Primitives/Onglets',
  component: ChoixDUnFormat
};

export default meta;

type Story = StoryObj<typeof ChoixDUnFormat>;

export const PremierOnglet: Story = { name: 'Premier onglet' };

export const Cliquer: Story = {
  name: 'Cliquer un onglet affiche son panneau, qui porte son nom',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Code' }));

    await expect(canvas.getByRole('tabpanel', { name: 'Code' })).toHaveTextContent('Un code à coller.');
  }
};

export const AuClavier: Story = {
  name: 'Les flèches passent d’un onglet à l’autre, la tabulation entre dans le panneau',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('tab', { name: 'Lien' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('tab', { name: 'QR code', selected: true })).toHaveFocus();
    await userEvent.tab();

    await expect(canvas.getByRole('tabpanel', { name: 'QR code' })).toHaveFocus();
  }
};
