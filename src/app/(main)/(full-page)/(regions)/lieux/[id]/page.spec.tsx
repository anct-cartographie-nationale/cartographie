import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import Page from './page';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const pageOf = (id: string, searchParams: Record<string, string>) =>
  Page({ params: Promise.resolve({ id }), searchParams: Promise.resolve(searchParams) });

describe('/lieux/[id]', () => {
  it('should redirect to the fiche of the lieu in its region and departement', async () => {
    await expect(pageOf('espace-numerique-de-lyon', {})).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/auvergne-rhone-alpes/rhone/lieux/espace-numerique-de-lyon;307;'
    });
  });

  it('should keep the filters when redirecting', async () => {
    await expect(pageOf('espace-numerique-de-lyon', { source: 'Coop' })).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/auvergne-rhone-alpes/rhone/lieux/espace-numerique-de-lyon?source=Coop;307;'
    });
  });

  it('should answer not found for an unknown lieu', async () => {
    await expect(pageOf('lieu-inconnu', {})).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
  });
});
