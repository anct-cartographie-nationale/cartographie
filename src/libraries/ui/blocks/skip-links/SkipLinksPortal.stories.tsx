import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SkipLinksPortal } from './SkipLinksPortal';
import { skipLinksId } from './skip-links';

const meta: Meta<typeof SkipLinksPortal> = {
  title: 'Librairies/UI/Blocs/Liens d’évitement/Portail',
  component: SkipLinksPortal,
  decorators: [
    (Story) => (
      <>
        <div id={skipLinksId} />
        <p className='p-4'>Les liens d’évitement s’affichent en tête de page.</p>
        <Story />
      </>
    )
  ]
};

export default meta;

type Story = StoryObj<typeof SkipLinksPortal>;

export const ParDefaut: Story = { name: 'Par défaut' };
