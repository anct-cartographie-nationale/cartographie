import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { Geolocate } from './geolocate';

const sansGeolocalisation = () => {
  Object.defineProperty(navigator, 'geolocation', { value: undefined, configurable: true });
  return () => {
    Reflect.deleteProperty(navigator, 'geolocation');
  };
};

const meta: Meta<typeof Geolocate> = {
  title: 'Cartographie/Me situer sur la carte',
  component: Geolocate
};

export default meta;

type Story = StoryObj<typeof Geolocate>;

export const Bouton: Story = { name: 'Bouton de géolocalisation' };

export const NavigateurSansGeolocalisation: Story = {
  name: 'Un navigateur sans géolocalisation le dit, sans quitter la page',
  tags: ['interaction'],
  beforeEach: sansGeolocalisation,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Se géolocaliser' }));

    await expect(await canvas.findByText('La géolocalisation n’est pas supportée par ce navigateur.')).toBeVisible();
  }
};
