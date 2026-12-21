export type Suggestions<TItem> = { items: TItem[]; isLoading: boolean; error?: string; unavailable?: string[] };

export const loadingSuggestions = <TItem>(): Partial<Suggestions<TItem>> => ({ isLoading: true });
