import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SkipLinks } from './SkipLinks';
import { defaultSkipLinks } from './skip-links';

const meta: Meta<typeof SkipLinks> = {
  title: 'Librairies/UI/Blocs/Liens d’évitement/Liens',
  component: SkipLinks,
  args: { links: defaultSkipLinks }
};

export default meta;

type Story = StoryObj<typeof SkipLinks>;

export const ParDefaut: Story = { name: 'Par défaut' };
