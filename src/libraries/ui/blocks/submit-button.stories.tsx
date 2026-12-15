import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SubmitButton } from './submit-button';

const meta: Meta<typeof SubmitButton> = {
  title: 'Librairies/UI/Blocs/Bouton d’envoi',
  component: SubmitButton,
  args: { children: 'Envoyer', color: 'btn-primary', isLoading: false, pendingLabel: 'Envoi en cours' }
};

export default meta;

type Story = StoryObj<typeof SubmitButton>;

export const Pret: Story = { name: 'Prêt à envoyer' };

export const EnCours: Story = { name: 'Envoi en cours', args: { isLoading: true } };
