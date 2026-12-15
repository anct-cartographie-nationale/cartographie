import { describe, expect, it } from 'vitest';
import { territoireFilterToParams } from './territoire-filter-to-params';

describe('paramètres d’adresse du filtre de territoire', () => {
  it('ajoute le type et les codes du territoire aux paramètres reçus', () => {
    const params = territoireFilterToParams(new URLSearchParams('services=aide'), {
      type: 'departements',
      codes: ['18', '36']
    });

    expect(Object.fromEntries(params)).toEqual({ services: 'aide', territoire_type: 'departements', territoires: '18,36' });
  });

  it('ne change pas les paramètres quand aucun territoire n’est choisi', () => {
    expect(territoireFilterToParams(new URLSearchParams('services=aide'), {}).toString()).toBe('services=aide');
  });

  it('n’ajoute rien quand le type est donné sans aucun code', () => {
    const params = territoireFilterToParams(new URLSearchParams(), { type: 'regions', codes: [] });

    expect(params.toString()).toBe('');
  });

  it('n’ajoute rien quand le type est donné sans la liste des codes', () => {
    expect(territoireFilterToParams(new URLSearchParams(), { type: 'regions' }).toString()).toBe('');
  });

  it('n’ajoute rien quand les codes sont donnés sans type', () => {
    expect(territoireFilterToParams(new URLSearchParams(), { codes: ['18'] }).toString()).toBe('');
  });

  it('laisse intacts les paramètres reçus', () => {
    const recus = new URLSearchParams('services=aide');
    territoireFilterToParams(recus, { type: 'communes', codes: ['18033'] });

    expect(recus.toString()).toBe('services=aide');
  });
});
