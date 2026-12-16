import type { Decorator, Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { provide } from '@/libraries/injection';
import { GEOLOCALISATION } from '../../action/geolocalisation.key';
import type { ResultatDeLaGeolocalisation } from '../../domain/ports';
import { Geolocate } from './Geolocate.slot';

const quandLaGeolocalisationRepond =
  (resultat: ResultatDeLaGeolocalisation): Decorator =>
  (Story) => {
    provide(GEOLOCALISATION, () => Promise.resolve(resultat));
    return <Story />;
  };

const meta: Meta<typeof Geolocate> = {
  title: 'Cartographie/Me situer sur la carte',
  component: Geolocate
};

export default meta;

type Story = StoryObj<typeof Geolocate>;

export const Bouton: Story = {
  name: 'Bouton de géolocalisation',
  decorators: [quandLaGeolocalisationRepond({ statut: 'trouvee', latitude: 47.08, longitude: 2.4 })]
};

export const NavigateurSansGeolocalisation: Story = {
  name: 'Un navigateur sans géolocalisation le dit, sans quitter la page',
  tags: ['interaction'],
  decorators: [quandLaGeolocalisationRepond({ statut: 'non-supportee' })],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Se géolocaliser' }));

    await expect(await canvas.findByText('La géolocalisation n’est pas supportée par ce navigateur.')).toBeVisible();
  }
};

export const PositionIntrouvable: Story = {
  name: 'Une position refusée ou introuvable le dit, sans quitter la page',
  tags: ['interaction'],
  decorators: [quandLaGeolocalisationRepond({ statut: 'introuvable' })],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Se géolocaliser' }));

    await expect(await canvas.findByText('Impossible de vous géolocaliser.')).toBeVisible();
  }
};

export const EchecAnnonce: Story = {
  name: 'Une position introuvable est annoncée comme une alerte',
  tags: ['interaction'],
  decorators: [quandLaGeolocalisationRepond({ statut: 'introuvable' })],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Se géolocaliser' }));

    await expect(await canvas.findByRole('alert')).toHaveTextContent('Impossible de vous géolocaliser.');
  }
};
