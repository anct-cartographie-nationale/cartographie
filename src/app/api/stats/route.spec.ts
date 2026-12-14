import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const statsOf = async (query: string) => (await GET(new NextRequest(`http://localhost/api/stats${query}`))).json();

describe('GET /api/stats', () => {
  it('should count the lieux of each region', async () => {
    expect(await statsOf('')).toMatchObject({
      regions: expect.arrayContaining([expect.objectContaining({ slug: 'centre-val-de-loire', nombreLieux: 2 })])
    });
  });

  it('should count the lieux of each departement', async () => {
    expect(await statsOf('')).toMatchObject({
      departements: expect.arrayContaining([expect.objectContaining({ slug: 'rhone', nombreLieux: 1 })])
    });
  });

  it('should only count the lieux matching the filters', async () => {
    expect(await statsOf('?dispositif_programmes_nationaux=France%20Services')).toMatchObject({
      regions: expect.arrayContaining([expect.objectContaining({ slug: 'centre-val-de-loire', nombreLieux: 1 })])
    });
  });
});
