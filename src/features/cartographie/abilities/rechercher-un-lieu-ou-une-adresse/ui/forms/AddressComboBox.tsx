import type { ReactNode } from 'react';
import { signalerUnChargementImpossible } from '@/configuration/telemetry/error-reporter/signaler-un-chargement-impossible';
import { signalerUneRechercheIndisponible } from '@/configuration/telemetry/error-reporter/signaler-une-recherche-indisponible';
import type { Address } from '@/libraries/geoplateforme';
import { inject } from '@/libraries/injection';
import { loadingSuggestions, type Suggestions } from '@/libraries/suggestions';
import { SEARCH_SOURCES } from '../../action/search-sources.key';
import { nomDeLAdresse } from '../presenters/nom-de-l-adresse.presenter';

type ChargerDesSuggestions = (saisie: string) => Promise<Suggestions<Address>>;

const moteurDeSuggestions: { charge?: Promise<ChargerDesSuggestions> | undefined } = {};

const MOTEUR = 'moteur de suggestions';

const enErreur = (erreur: unknown): Error => (erreur instanceof Error ? erreur : new Error(String(erreur)));

const signalerPuisRejeter = (erreur: unknown): never => {
  signalerUnChargementImpossible(enErreur(erreur));
  throw erreur;
};

const chargerLesSources = () => inject(SEARCH_SOURCES)().catch(signalerPuisRejeter);

const chargerLeMoteur = (): Promise<ChargerDesSuggestions> => {
  moteurDeSuggestions.charge ??= import('../presenters/suggestions-d-adresses.presenter').then(
    ({ suggestionsDAdresses }) => suggestionsDAdresses(chargerLesSources, signalerUneRechercheIndisponible),
    (erreur: unknown) => {
      moteurDeSuggestions.charge = undefined;
      return signalerPuisRejeter(erreur);
    }
  );
  return moteurDeSuggestions.charge;
};

const moteurIndisponible = (): Suggestions<Address> => ({
  items: [],
  isLoading: false,
  error: `Recherche indisponible : ${MOTEUR}`
});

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
