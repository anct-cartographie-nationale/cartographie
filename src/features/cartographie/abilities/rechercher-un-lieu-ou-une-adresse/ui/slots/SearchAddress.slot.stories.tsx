import type { Decorator, Meta, StoryObj } from '@storybook/nextjs-vite';
import { fail, succeed } from 'effect/Effect';
import { expect, waitFor } from 'storybook/test';
import { errorReporter } from '@/configuration/telemetry/error-reporter';
import { ERROR_REPORTER } from '@/configuration/telemetry/error-reporter/error-reporter.key';
import type { Address } from '@/libraries/geoplateforme';
import { provide } from '@/libraries/injection';
import type { SuggestionSource } from '@/libraries/suggestions';
import { SEARCH_SOURCES } from '../../action/search-sources.key';
import { SearchAddress } from './SearchAddress.slot';

const adresseABourges: Address = {
  id: 'adresse-12-rue-moyenne',
  label: '12 rue Moyenne 18000 Bourges',
  city: 'Bourges',
  citycode: '18033',
  postcode: '18000',
  street: '12 rue Moyenne',
  x: 47.081,
  y: 2.398
};

const mediathequeDeBourges: Address = {
  id: 'mediatheque-de-bourges',
  lieuId: 'mediatheque-de-bourges',
  label: '12 rue Moyenne, 18033 Bourges',
  name: 'Médiathèque de Bourges',
  city: 'Bourges',
  citycode: '18033',
  postcode: '18000',
  street: '12 rue Moyenne'
};

const mediatrice: Address = {
  ...mediathequeDeBourges,
  id: 'camille-exemple-mediatheque-de-bourges',
  name: 'Camille Exemple - Médiathèque de Bourges'
};

const trouve = (name: string, adresses: Address[]): SuggestionSource<Address> => ({ name, search: () => succeed(adresses) });

const indisponible = (name: string): SuggestionSource<Address> => ({
  name,
  search: () => fail(new Error(`${name} indisponible`))
});

const avecLesSources =
  (sources: SuggestionSource<Address>[]): Decorator =>
  (Story) => {
    provide(SEARCH_SOURCES, () => Promise.resolve(sources));
    provide(ERROR_REPORTER, errorReporter);
    return (
      <div className='h-96 p-4'>
        <Story />
      </div>
    );
  };

const meta: Meta<typeof SearchAddress> = {
  title: 'Recherche/Rechercher une adresse, un lieu ou une personne',
  component: SearchAddress,
  decorators: [
    avecLesSources([
      trouve('médiateurs', [mediatrice]),
      trouve('lieux', [mediathequeDeBourges]),
      trouve('adresses', [adresseABourges])
    ])
  ]
};

export default meta;

type Story = StoryObj<typeof SearchAddress>;

export const Vide: Story = { name: 'Vide' };

export const SuggestionsDeToutesLesSources: Story = {
  name: 'Saisir propose les personnes, les lieux et les adresses',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: 'Rechercher une adresse' }), 'Bourges');

    await expect(await canvas.findByRole('option', { name: /Camille Exemple/ })).toBeVisible();
    await expect(canvas.getByRole('option', { name: /^Médiathèque de Bourges/ })).toBeVisible();
    await expect(canvas.getByRole('option', { name: '12 rue Moyenne 18000 Bourges' })).toBeVisible();
  }
};

export const UneSourceIndisponible: Story = {
  name: 'Une source indisponible est signalée, les autres répondent',
  tags: ['interaction'],
  decorators: [avecLesSources([trouve('lieux', [mediathequeDeBourges]), indisponible('adresses')])],
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: 'Rechercher une adresse' }), 'Bourges');

    await expect(await canvas.findByText('Recherche momentanément indisponible : adresses')).toBeVisible();
    await expect(canvas.getByRole('option', { name: /^Médiathèque de Bourges/ })).toBeVisible();
  }
};

export const ChoisirUneSuggestion: Story = {
  name: 'Choisir une suggestion la garde dans le champ',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: 'Rechercher une adresse' }), 'Bourges');
    await userEvent.click(await canvas.findByRole('option', { name: '12 rue Moyenne 18000 Bourges' }));

    await expect(canvas.getByRole('combobox', { name: 'Rechercher une adresse' })).toHaveValue('12 rue Moyenne 18000 Bourges');
    await expect(canvas.getByRole('button', { name: 'Effacer la recherche' })).toBeVisible();
  }
};

export const EffacerRendLeFocus: Story = {
  name: 'Effacer la recherche rend le focus au champ',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    const champ = canvas.getByRole('combobox', { name: 'Rechercher une adresse' });
    await userEvent.type(champ, 'Bourges');
    await userEvent.click(await canvas.findByRole('option', { name: '12 rue Moyenne 18000 Bourges' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Effacer la recherche' }));

    await waitFor(() => expect(champ).toHaveFocus());
    await expect(champ).toHaveValue('');
  }
};

export const IndisponibiliteAnnoncee: Story = {
  name: 'Une source indisponible est annoncée',
  tags: ['interaction'],
  decorators: [avecLesSources([trouve('lieux', [mediathequeDeBourges]), indisponible('adresses')])],
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: 'Rechercher une adresse' }), 'Bourges');

    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent('Recherche momentanément indisponible : adresses')
    );
  }
};
