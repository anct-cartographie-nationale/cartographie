import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const exportOf = (region: string) =>
  GET(new NextRequest(`http://localhost/api/[region]/lieux/exporter`.replace('[region]', region)), {
    params: Promise.resolve({ region })
  });

describe('GET /api/[region]/lieux/exporter', () => {
  it('should name the csv file after the region', async () => {
    expect((await exportOf('centre-val-de-loire')).headers.get('Content-Disposition')).toMatch(
      /^attachment; filename="lieux-inclusion-numerique-centre-val-de-loire-\d{4}-\d{2}-\d{2}\.csv"$/
    );
  });

  it('should export the lieux of the region', async () => {
    expect(await (await exportOf('centre-val-de-loire')).text()).toContain('France services de Vierzon');
  });

  it('should not export the lieux outside the region', async () => {
    expect(await (await exportOf('centre-val-de-loire')).text()).not.toContain('Espace numérique de Lyon');
  });

  it('should answer not found for an unknown region', async () => {
    expect((await exportOf('atlantide')).status).toBe(404);
  });
});
