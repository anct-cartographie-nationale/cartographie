import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const lieuxOfChunk = (query: string) => GET(new NextRequest(`http://localhost/api/lieux/chunk${query}`));

describe('GET /api/lieux/chunk', () => {
  it('should give the position of the lieux in the map chunk', async () => {
    expect(await (await lieuxOfChunk('?latitude=45.7676&longitude=4.8364')).json()).toStrictEqual([
      { id: 'espace-numerique-de-lyon', nom: 'Espace numérique de Lyon', latitude: 45.7676, longitude: 4.8364 }
    ]);
  });

  it('should refuse a chunk without position', async () => {
    expect((await lieuxOfChunk('')).status).toBe(422);
  });
});
