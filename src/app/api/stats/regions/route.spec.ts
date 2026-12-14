import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const regionsStats = async (query: string) => (await GET(new NextRequest(`http://localhost/api/stats/regions${query}`))).json();

describe('GET /api/stats/regions', () => {
  it('should count the lieux of each region', async () => {
    expect(await regionsStats('')).toContainEqual(expect.objectContaining({ slug: 'auvergne-rhone-alpes', nombreLieux: 1 }));
  });

  it('should only list the regions of the territoire', async () => {
    expect(await regionsStats('?territoire_type=regions&territoires=24')).toStrictEqual([
      expect.objectContaining({ slug: 'centre-val-de-loire', nombreLieux: 2 })
    ]);
  });
});
