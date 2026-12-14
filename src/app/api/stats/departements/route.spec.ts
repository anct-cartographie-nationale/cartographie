import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const departementsStats = async (query: string) =>
  (await GET(new NextRequest(`http://localhost/api/stats/departements${query}`))).json();

describe('GET /api/stats/departements', () => {
  it('should count the lieux of each departement', async () => {
    expect(await departementsStats('')).toContainEqual(expect.objectContaining({ slug: 'cher', nombreLieux: 2 }));
  });

  it('should only list the departements of the territoire', async () => {
    expect(await departementsStats('?territoire_type=departements&territoires=69')).toStrictEqual([
      expect.objectContaining({ slug: 'rhone', nombreLieux: 1 })
    ]);
  });
});
