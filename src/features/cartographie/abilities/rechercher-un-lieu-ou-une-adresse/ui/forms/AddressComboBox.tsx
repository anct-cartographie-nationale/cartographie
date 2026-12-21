import type { ReactNode } from 'react';
import { signalerUneRechercheIndisponible } from '@/configuration/telemetry/error-reporter/signaler-une-recherche-indisponible';
import type { Address } from '@/libraries/geoplateforme';
import { inject } from '@/libraries/injection';
import { loadingSuggestions, type Suggestions } from '@/libraries/suggestions';
import { SEARCH_SOURCES } from '../../action/search-sources.key';
import { nomDeLAdresse } from '../presenters/nom-de-l-adresse.presenter';

type ChargerDesSuggestions = (saisie: string) => Promise<Suggestions<Address>>;

const moteurDeSuggestions: { charge?: Promise<ChargerDesSuggestions> | undefined } = {};

const MOTEUR = 'moteur de suggestions';

const chargerLeMoteur = (): Promise<ChargerDesSuggestions> => {
  moteurDeSuggestions.charge ??= import('../presenters/suggestions-d-adresses.presenter').then(
    ({ suggestionsDAdresses }) => suggestionsDAdresses(() => inject(SEARCH_SOURCES)(), signalerUneRechercheIndisponible),
    (erreur: unknown) => {
      moteurDeSuggestions.charge = undefined;
      throw erreur;
    }
  );
  return moteurDeSuggestions.charge;
};

const moteurIndisponible = (): Suggestions<Address> => {
  signalerUneRechercheIndisponible(MOTEUR);
  return { items: [], isLoading: false, error: `Recherche indisponible : ${MOTEUR}` };
};

const loadSuggestions: ChargerDesSuggestions = (saisie) =>
  chargerLeMoteur().then((chercher) => chercher(saisie), moteurIndisponible);

const itemToKey = (item: Address): string => item.id;

const renderItem = ({ item }: { item: Address }): ReactNode => (
  <span className='flex flex-col gap-0 items-start'>
    {item.name != null && <span className='font-bold'>{item.name}</span>}
    <span>{item.label}</span>
  </span>
);

export const AddressComboBox: {
  itemToString: typeof nomDeLAdresse;
  itemToKey: typeof itemToKey;
  loadSuggestions: typeof loadSuggestions;
  beforeLoadSuggestions: typeof loadingSuggestions;
} = {
  itemToString: nomDeLAdresse,
  itemToKey,
  loadSuggestions,
  beforeLoadSuggestions: loadingSuggestions
};

export const AddressOptions: { itemToKey: typeof itemToKey; renderItem: typeof renderItem } = {
  itemToKey,
  renderItem
};
