import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const total = async (query: string) => (await GET(new NextRequest(`http://localhost/api/stats/total${query}`))).json();

describe('GET /api/stats/total', () => {
  it('should count every lieu', async () => {
    expect(await total('')).toStrictEqual({ totalLieux: 3 });
  });

  it('should only count the lieux matching the filters', async () => {
    expect(await total('?dispositif_programmes_nationaux=Conseillers%20num%C3%A9riques')).toStrictEqual({ totalLieux: 1 });
  });
});
