import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

describe('GET /api/sources', () => {
  it('should list the sources of the lieux in alphabetical order', async () => {
    expect(await (await GET(new NextRequest('http://localhost/api/sources'))).json()).toStrictEqual({
      sources: ['Conseiller Numérique', 'Coop', 'France Services']
    });
  });
});
