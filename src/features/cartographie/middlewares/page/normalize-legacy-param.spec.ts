import { describe, expect, it } from 'vitest';
import { normalizeLegacyParam } from './normalize-legacy-param';

describe('normalizeLegacyParam', () => {
  it('should drop case, accents, spaces and punctuation', () => {
    expect(normalizeLegacyParam("Provence-Alpes-Côte d'Azur")).toBe('provencealpescotedazur');
  });
});
