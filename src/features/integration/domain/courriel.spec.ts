import { describe, expect, it } from 'vitest';
import { Courriel } from './courriel';

describe('Courriel', () => {
  it('should accept an e-mail address', () => {
    expect(Courriel('jeanne@example.org')).toBe('jeanne@example.org');
  });

  it('should refuse a text that is not an e-mail address', () => {
    expect(() => Courriel('jeanne')).toThrow('Adresse e-mail invalide');
  });
});
