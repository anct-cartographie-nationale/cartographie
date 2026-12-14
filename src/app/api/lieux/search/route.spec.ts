import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const lieuxNamed = (query: string) => GET(new NextRequest(`http://localhost/api/lieux/search${query}`));

describe('GET /api/lieux/search', () => {
  it('should find the lieux whose name contains the text, whatever the case', async () => {
    expect(await (await lieuxNamed('?q=bourges')).json()).toStrictEqual([
      {
        id: 'mediatheque-de-bourges',
        nom: 'Médiathèque de Bourges',
        latitude: 47.0811,
        longitude: 2.3988,
        adresse: {
          numero_voie: '12',
          repetition: '',
          nom_voie: 'rue Moyenne',
          commune: 'Bourges',
          code_postal: '18000',
          code_insee: '18033'
        }
      }
    ]);
  });

  it('should refuse a search without text', async () => {
    expect((await lieuxNamed('')).status).toBe(422);
  });
});
