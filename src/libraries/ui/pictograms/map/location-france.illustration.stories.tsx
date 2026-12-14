import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LocationFranceIllustration } from './location-france.illustration';

const meta: Meta<typeof LocationFranceIllustration> = {
  title: 'Librairies/UI/Pictogrammes/Localisation en France',
  component: LocationFranceIllustration
};

export default meta;

type Story = StoryObj<typeof LocationFranceIllustration>;

export const ParDefaut: Story = { name: 'Par défaut' };
