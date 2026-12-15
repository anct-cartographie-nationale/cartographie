'use client';

import { type UseComboboxReturnValue, useCombobox } from 'downshift';
import { type Dispatch, type ReactNode, type SetStateAction, useState } from 'react';

export type ComboBoxData<TItem, TPayload> = {
  itemToString: (item: TItem | null) => string;
  beforeLoadSuggestions?: (inputValue: string) => Partial<TPayload>;
  loadSuggestions: (inputValue: string) => Promise<{ items: TItem[] } & TPayload>;
};

export type ComboBoxProps<TItem, TPayload extends object> = {
  defaultItems?: TItem[];
  defaultValue?: TItem;
  clearOnSelect?: boolean;
  onSelectedItemChange?: (item: TItem) => void;
  children: (props: {
    getLabelProps: UseComboboxReturnValue<TItem>['getLabelProps'];
    getMenuProps: UseComboboxReturnValue<TItem>['getMenuProps'];
    getToggleButtonProps: UseComboboxReturnValue<TItem>['getToggleButtonProps'];
    getInputProps: UseComboboxReturnValue<TItem>['getInputProps'];
    getItemProps: UseComboboxReturnValue<TItem>['getItemProps'];
    inputValue: UseComboboxReturnValue<TItem>['inputValue'];
    setInputValue: UseComboboxReturnValue<TItem>['setInputValue'];
    reset: UseComboboxReturnValue<TItem>['reset'];
    isOpen: boolean;
    selectedItem: TItem | null;
    highlightedItem: TItem | null;
    items: TItem[];
    setItems: Dispatch<SetStateAction<TItem[]>>;
    payload: Partial<TPayload>;
  }) => ReactNode;
} & ComboBoxData<TItem, TPayload>;

export const ComboBox = <TItem, TPayload extends object>({
  defaultItems = [],
  defaultValue,
  beforeLoadSuggestions,
  loadSuggestions,
  itemToString,
  clearOnSelect = false,
  onSelectedItemChange,
  children
}: ComboBoxProps<TItem, TPayload>) => {
  const [items, setItems] = useState<TItem[]>(defaultItems);
  const [payload, setPayload] = useState<Partial<TPayload>>({});

  const {
    getLabelProps,
    getInputProps,
    getMenuProps,
    getToggleButtonProps,
    getItemProps,
    setInputValue,
    reset,
    inputValue,
    isOpen,
    selectedItem,
    highlightedIndex
  } = useCombobox({
    onInputValueChange: async ({ inputValue }: { inputValue: string }): Promise<void> => {
      setPayload((prevState) => ({ ...prevState, ...beforeLoadSuggestions?.(inputValue) }));
      const suggestions = await loadSuggestions(inputValue);
      setItems(suggestions.items);
      setPayload(suggestions);
    },
    items,
    itemToString,
    onSelectedItemChange: (changes) => {
      if (changes.selectedItem != null) {
        onSelectedItemChange?.(changes.selectedItem);
      }
      if (!clearOnSelect) {
        return;
      }
      setInputValue('');
      setItems([]);
    },
    defaultInputValue: itemToString(defaultValue ?? null)
  });

  return children({
    getLabelProps,
    getInputProps,
    getMenuProps,
    getToggleButtonProps,
    getItemProps,
    setInputValue,
    reset,
    inputValue,
    isOpen,
    selectedItem,
    highlightedItem: items[highlightedIndex] ?? null,
    items,
    setItems,
    payload
  });
};
