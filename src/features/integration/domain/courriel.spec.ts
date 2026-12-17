import { describe, expect, it } from 'vitest';
import { Courriel } from './courriel';

describe('Courriel', () => {
  it('should accept an e-mail address', () => {
    expect(Courriel('jeanne@example.org')).toBe('jeanne@example.org');
  });

  it('should refuse a text that is not an e-mail address', () => {
    expect(() => Courriel('jeanne')).toThrow('Adresse e-mail invalide. Exemple : nom@domaine.fr');
  });

  it('should accept an e-mail address of 254 characters', () => {
    const adresse = `${'a'.repeat(242)}@example.org`;

    expect(Courriel(adresse)).toBe(adresse);
  });

  it('should refuse an e-mail address of 255 characters', () => {
    expect(() => Courriel(`${'a'.repeat(243)}@example.org`)).toThrow('L’adresse e-mail ne doit pas dépasser 254 caractères');
  });
});
