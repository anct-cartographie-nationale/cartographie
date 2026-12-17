import { describe, expect, it } from 'vitest';
import { masquerLaSaisie } from './masquer-la-saisie';

describe('masquer la saisie', () => {
  it('retire le texte cherché de l’adresse d’une recherche', () => {
    expect(masquerLaSaisie('https://data.geopf.fr/geocodage/search?q=12+rue+Moyenne&limit=5')).toBe(
      'https://data.geopf.fr/geocodage/search?q=[saisie]&limit=5'
    );
  });

  it('le retire où qu’il soit dans l’adresse', () => {
    expect(masquerLaSaisie('/api/mediateurs/search?limit=5&q=Jeanne%20Martin')).toBe(
      '/api/mediateurs/search?limit=5&q=[saisie]'
    );
  });

  it('garde les autres adresses', () => {
    expect(masquerLaSaisie('/api/lieux/chunk?latitude=48.9&longitude=3')).toBe('/api/lieux/chunk?latitude=48.9&longitude=3');
  });
});
