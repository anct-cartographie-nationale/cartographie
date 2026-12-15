import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TechnicalErrorIllustration } from './TechnicalErrorIllustration';

const meta: Meta<typeof TechnicalErrorIllustration> = {
  title: 'Librairies/UI/Pictogrammes/Erreur technique',
  component: TechnicalErrorIllustration
};

export default meta;

type Story = StoryObj<typeof TechnicalErrorIllustration>;

export const ParDefaut: Story = { name: 'Par défaut' };
