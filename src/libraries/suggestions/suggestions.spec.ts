import { describe, expect, it } from 'vitest';
import { loadingSuggestions } from './suggestions';

describe('loadingSuggestions', () => {
  it('should only mark the suggestions as loading', () => {
    expect(loadingSuggestions()).toStrictEqual({ isLoading: true });
  });
});
