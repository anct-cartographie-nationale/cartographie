import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import type { TerritoireSource } from '@/features/integration/domain';
import { provide } from '@/libraries/injection';
import { actionTemoin } from '@/libraries/temoin';
import { SEND_INTEGRATION_REQUEST_ACTION } from '../../injection/send-integration-request-action.key';
import { TERRITOIRE_SOURCE } from '../../injection/territoire-source.key';
import { IntegrerPage } from './integrer.page';

const sourceVide: TerritoireSource = { searchCommunes: () => Promise.resolve([]), searchEpcis: () => Promise.resolve([]) };

const envoi = actionTemoin<unknown, { success: true; data: undefined }>({ success: true, data: undefined });

const meta: Meta<typeof IntegrerPage> = {
  title: 'Pages/Intégration/Intégrer la cartographie',
  component: IntegrerPage,
  decorators: [
    (Story) => {
      provide(TERRITOIRE_SOURCE, sourceVide);
      provide(SEND_INTEGRATION_REQUEST_ACTION, envoi.action);
      return <Story />;
    }
  ],
  args: {
    siteUrl: 'https://cartographie.societenumerique.gouv.fr',
    version: '6.38.0',
    contactEmail: 'carto@inclusion-numerique.anct.gouv.fr'
  }
};

export default meta;

type Story = StoryObj<typeof IntegrerPage>;

export const Integrer: Story = {
  name: 'Intégrer la cartographie sur vos supports'
};

export const EcrireALEquipe: Story = {
  name: 'L’adresse de l’équipe invite à lui écrire',
  tags: ['interaction'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'carto@inclusion-numerique.anct.gouv.fr' })).toHaveAttribute(
      'href',
      'mailto:carto@inclusion-numerique.anct.gouv.fr'
    );
  }
};
