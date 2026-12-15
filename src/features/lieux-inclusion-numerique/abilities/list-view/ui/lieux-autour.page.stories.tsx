import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { lieuxExemples, maintenantDesExemples, premierePage } from './lieux.exemples';
import { LieuxAutourPage } from './lieux-autour.page';

const meta: Meta<typeof LieuxAutourPage> = {
  title: 'Pages/Lieux/Lieux autour d’une adresse',
  component: LieuxAutourPage,
  args: { paginated: premierePage(lieuxExemples), maintenant: maintenantDesExemples }
};

export default meta;

type Story = StoryObj<typeof LieuxAutourPage>;

export const AutourDUneAdresse: Story = {
  name: 'Autour d’une adresse',
  args: { autour: { lat: 47.081, lng: 2.398, adresse: '12 rue Moyenne 18000 Bourges', commune: '18033' } }
};

export const AutourDeLaPosition: Story = {
  name: 'Autour de la position de la personne',
  args: { autour: { lat: 47.081, lng: 2.398, geolocalise: '1' } }
};

export const AutourDuCentreDeLaCarte: Story = {
  name: 'Autour du centre de la carte, sans lieu',
  args: { autour: { lat: 47.081, lng: 2.398 }, paginated: premierePage([]) }
};
