import type { ReactNode } from 'react';
import type { Address } from '@/libraries/geoplateforme';
import { inject } from '@/libraries/injection';
import { debouncedSuggestions, loadingSuggestions, searchAcross } from '@/libraries/ui/primitives/debounced-suggestions';
import { SEARCH_SOURCES } from '../../action/search-sources.key';

const loadSuggestions = debouncedSuggestions((input: string) => searchAcross(inject(SEARCH_SOURCES))(input));

const itemToString = (item: Address | null): string => (item == null ? '' : (item.name ?? item.label));

const itemToKey = (item: Address): string => item.id;

const renderItem = ({ item }: { item: Address }): ReactNode => (
  <span className='flex flex-col gap-0 items-start'>
    {item.name != null && <span className='font-bold'>{item.name}</span>}
    <span>{item.label}</span>
  </span>
);

export const AddressComboBox: {
  itemToString: typeof itemToString;
  itemToKey: typeof itemToKey;
  loadSuggestions: typeof loadSuggestions;
  beforeLoadSuggestions: typeof loadingSuggestions;
} = {
  itemToString,
  itemToKey,
  loadSuggestions,
  beforeLoadSuggestions: loadingSuggestions
};

export const AddressOptions: { itemToKey: typeof itemToKey; renderItem: typeof renderItem } = {
  itemToKey,
  renderItem
};
