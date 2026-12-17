import type { ReactNode } from 'react';
import { signalerUneRechercheIndisponible } from '@/configuration/telemetry/error-reporter/signaler-une-recherche-indisponible';
import type { Address } from '@/libraries/geoplateforme';
import { inject } from '@/libraries/injection';
import { loadingSuggestions } from '@/libraries/suggestions';
import { SEARCH_SOURCES } from '../../action/search-sources.key';
import { nomDeLAdresse, suggestionsDAdresses } from '../presenters/suggestions-d-adresses.presenter';

const loadSuggestions = suggestionsDAdresses(() => inject(SEARCH_SOURCES), signalerUneRechercheIndisponible);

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
