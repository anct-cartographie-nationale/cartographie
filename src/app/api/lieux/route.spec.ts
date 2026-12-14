import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import { GET } from './route';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const lieuxAt = async (url: string) => (await GET(new NextRequest(url))).json();

describe('GET /api/lieux', () => {
  it('should count every lieu', async () => {
    expect(await lieuxAt('http://localhost/api/lieux')).toMatchObject({ totalLieux: 3 });
  });

  it('should list the lieux by name', async () => {
    expect(await lieuxAt('http://localhost/api/lieux')).toMatchObject({
      lieux: [{ nom: 'Espace numérique de Lyon' }, { nom: 'France services de Vierzon' }, { nom: 'Médiathèque de Bourges' }]
    });
  });

  it('should locate each lieu in its region and departement', async () => {
    expect(await lieuxAt('http://localhost/api/lieux?limit=1')).toMatchObject({
      lieux: [{ id: 'espace-numerique-de-lyon', region: 'auvergne-rhone-alpes', departement: 'rhone' }]
    });
  });

  it('should list the requested page', async () => {
    expect(await lieuxAt('http://localhost/api/lieux?page=2&limit=2')).toMatchObject({
      lieux: [{ nom: 'Médiathèque de Bourges' }]
    });
  });

  it('should only count the lieux matching the filters', async () => {
    expect(await lieuxAt('http://localhost/api/lieux?dispositif_programmes_nationaux=France%20Services')).toMatchObject({
      totalLieux: 1
    });
  });
});
