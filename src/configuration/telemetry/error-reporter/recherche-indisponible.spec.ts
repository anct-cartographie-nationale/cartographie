import { describe, expect, it } from 'vitest';
import { rechercheIndisponible } from './recherche-indisponible';

describe('recherche indisponible', () => {
  it('nomme la source dans le message et dans les attributs', () => {
    expect(rechercheIndisponible('adresses')).toStrictEqual({
      message: 'Recherche indisponible : adresses',
      level: 'error',
      attributes: { source: 'adresses' },
      fingerprint: ['recherche-indisponible', 'adresses']
    });
  });
});
