import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const exportOf = (query: string) => GET(new NextRequest(`http://localhost/api/lieux/exporter${query}`));

describe('GET /api/lieux/exporter', () => {
  it('should download the export as a csv file', async () => {
    expect((await exportOf('')).headers.get('Content-Disposition')).toMatch(
      /^attachment; filename="lieux-inclusion-numerique-\d{4}-\d{2}-\d{2}\.csv"$/
    );
  });

  it('should export every lieu', async () => {
    expect(await (await exportOf('')).text()).toContain('Espace numérique de Lyon');
  });

  it('should only export the lieux matching the filters', async () => {
    expect(await (await exportOf('?dispositif_programmes_nationaux=France%20Services')).text()).not.toContain(
      'Médiathèque de Bourges'
    );
  });
});
