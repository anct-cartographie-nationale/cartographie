import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const lieuWithId = (id: string) =>
  GET(new NextRequest(`http://localhost/api/lieux/${id}`), { params: Promise.resolve({ id }) });

describe('GET /api/lieux/[id]', () => {
  it('should give the details of the lieu', async () => {
    expect(await (await lieuWithId('mediatheque-de-bourges')).json()).toMatchObject({
      nom: 'Médiathèque de Bourges',
      adresse: '12 rue Moyenne, 18000 Bourges',
      region: 'centre-val-de-loire',
      departement: 'cher'
    });
  });

  it('should answer not found for an unknown lieu', async () => {
    expect((await lieuWithId('lieu-inconnu')).status).toBe(404);
  });
});
