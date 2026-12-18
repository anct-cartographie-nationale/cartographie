import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { SkipLinksPortal, SkipLinksProvider } from './SkipLinksPortal';
import { skipLinksId, skipLinksWithoutFooter } from './skip-links';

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

export const SansPiedDePage: Story = {
  name: 'Sans pied de page, seul le lien vers le contenu reste',
  tags: ['interaction'],
  decorators: [
    (Story) => (
      <SkipLinksProvider links={skipLinksWithoutFooter}>
        <Story />
      </SkipLinksProvider>
    )
  ],
  play: async ({ canvas }) => {
    const liens = await canvas.findAllByRole('link');
    await expect(liens.map((lien) => lien.textContent)).toEqual(['Contenu']);
  }
};
