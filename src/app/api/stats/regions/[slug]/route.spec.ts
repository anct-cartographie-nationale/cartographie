import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const regionTotal = (slug: string) =>
  GET(new NextRequest(`http://localhost/api/stats/regions/${slug}`), { params: Promise.resolve({ slug }) });

describe('GET /api/stats/regions/[slug]', () => {
  it('should count the lieux of the region', async () => {
    expect(await (await regionTotal('auvergne-rhone-alpes')).json()).toStrictEqual({ totalLieux: 1 });
  });

  it('should answer not found for an unknown region', async () => {
    expect((await regionTotal('atlantide')).status).toBe(404);
  });
});
