import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const lieuxInRegion = (slug: string) =>
  GET(new NextRequest(`http://localhost/api/lieux/region/${slug}`), { params: Promise.resolve({ slug }) });

describe('GET /api/lieux/region/[slug]', () => {
  it('should list the lieux of the region', async () => {
    expect(await (await lieuxInRegion('centre-val-de-loire')).json()).toMatchObject({
      lieux: [{ nom: 'France services de Vierzon' }, { nom: 'Médiathèque de Bourges' }],
      totalLieux: 2
    });
  });

  it('should answer not found for an unknown region', async () => {
    expect((await lieuxInRegion('atlantide')).status).toBe(404);
  });
});
