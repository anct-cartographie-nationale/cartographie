import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const exportOf = (region: string, departement: string) =>
  GET(
    new NextRequest(
      `http://localhost/api/[region]/[departement]/lieux/exporter`
        .replace('[region]', region)
        .replace('[departement]', departement)
    ),
    {
      params: Promise.resolve({ region, departement })
    }
  );

describe('GET /api/[region]/[departement]/lieux/exporter', () => {
  it('should name the csv file after the departement', async () => {
    expect((await exportOf('auvergne-rhone-alpes', 'rhone')).headers.get('Content-Disposition')).toMatch(
      /^attachment; filename="lieux-inclusion-numerique-rhone-\d{4}-\d{2}-\d{2}\.csv"$/
    );
  });

  it('should export the lieux of the departement', async () => {
    expect(await (await exportOf('auvergne-rhone-alpes', 'rhone')).text()).toContain('Espace numérique de Lyon');
  });

  it('should not export the lieux outside the departement', async () => {
    expect(await (await exportOf('auvergne-rhone-alpes', 'rhone')).text()).not.toContain('Médiathèque de Bourges');
  });

  it('should answer not found for a departement outside the region', async () => {
    expect((await exportOf('bretagne', 'rhone')).status).toBe(404);
  });
});
