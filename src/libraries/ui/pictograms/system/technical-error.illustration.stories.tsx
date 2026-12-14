import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TechnicalErrorIllustration } from './technical-error.illustration';

const meta: Meta<typeof TechnicalErrorIllustration> = {
  title: 'Librairies/UI/Pictogrammes/Erreur technique',
  component: TechnicalErrorIllustration
};

export default meta;

type Story = StoryObj<typeof TechnicalErrorIllustration>;

export const ParDefaut: Story = { name: 'Par défaut' };
