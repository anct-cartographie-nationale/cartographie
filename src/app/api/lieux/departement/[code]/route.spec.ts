import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const lieuxInDepartement = (code: string, query = '') =>
  GET(new NextRequest(`http://localhost/api/lieux/departement/${code}${query}`), { params: Promise.resolve({ code }) });

describe('GET /api/lieux/departement/[code]', () => {
  it('should list the lieux of the departement', async () => {
    expect(await (await lieuxInDepartement('69')).json()).toMatchObject({
      lieux: [{ nom: 'Espace numérique de Lyon' }],
      totalLieux: 1
    });
  });

  it('should list ten lieux per page by default', async () => {
    expect(await (await lieuxInDepartement('18', '?page=2')).json()).toMatchObject({ lieux: [], totalLieux: 2 });
  });

  it('should answer not found for an unknown departement', async () => {
    expect((await lieuxInDepartement('00')).status).toBe(404);
  });
});
