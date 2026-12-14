import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const lieuxAround = (query: string) => GET(new NextRequest(`http://localhost/api/lieux/autour${query}`));

describe('GET /api/lieux/autour', () => {
  it('should list the nearest lieux first', async () => {
    expect(await (await lieuxAround('?lat=47.0811&lng=2.3988&limit=2')).json()).toMatchObject({
      lieux: [{ nom: 'Médiathèque de Bourges' }, { nom: 'France services de Vierzon' }],
      totalLieux: 3
    });
  });

  it('should not give the distance from the centre of the map', async () => {
    expect(await (await lieuxAround('?lat=47.0811&lng=2.3988&limit=1')).json()).not.toHaveProperty('lieux.0.distance');
  });

  it('should give the distance from the searched address', async () => {
    expect(await (await lieuxAround('?lat=47.0811&lng=2.3988&adresse=Bourges&page=2&limit=1')).json()).toMatchObject({
      lieux: [{ nom: 'France services de Vierzon', distance: '29.47' }]
    });
  });

  it('should answer not found without a position', async () => {
    expect((await lieuxAround('')).status).toBe(404);
  });
});
