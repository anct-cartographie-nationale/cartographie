import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen } from 'storybook/test';
import { ClipboardButton } from './clipboard-button';

const meta: Meta<typeof ClipboardButton> = {
  title: 'Librairies/UI/Blocs/Bouton de copie',
  component: ClipboardButton,
  decorators: [
    (Story) => (
      <div className='p-16'>
        <Story />
      </div>
    )
  ],
  args: {
    kind: 'btn-link',
    target: 'https://cartographie.societenumerique.gouv.fr/lieux/mediatheque-de-bourges',
    message: { success: 'Lien copié dans le presse-papier', error: 'Impossible de copier le lien dans le presse-papier' },
    duration: 60_000,
    children: 'Copier le lien de la page'
  }
};

export default meta;

type Story = StoryObj<typeof ClipboardButton>;

export const ParDefaut: Story = { name: 'Par défaut' };

export const Copie: Story = {
  name: 'Copier confirme que le lien est dans le presse-papier',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Copier le lien de la page' }));

    await expect(await screen.findByRole('tooltip')).toHaveTextContent('Lien copié dans le presse-papier');
  }
};
