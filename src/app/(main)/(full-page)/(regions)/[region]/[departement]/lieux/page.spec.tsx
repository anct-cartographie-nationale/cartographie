import type { ReactElement, ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import Page, { generateMetadata, generateStaticParams } from './page';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const metadataOf = (departement: string) =>
  generateMetadata({ params: Promise.resolve({ region: 'centre-val-de-loire', departement }) });

const contentOf = async (page: Promise<ReactNode>): Promise<ReactNode> =>
  ((await page) as ReactElement<{ children: ReactNode }>).props.children;

const pageOf = (region: string, departement: string, searchParams: Record<string, string>) =>
  contentOf(Page({ params: Promise.resolve({ region, departement }), searchParams: Promise.resolve(searchParams) }));

describe('/[region]/[departement]/lieux', () => {
  it('should title the page after the departement', async () => {
    expect(await metadataOf('cher')).toMatchObject({ title: 'Liste des lieux - Cher | Cartographie nationale' });
  });

  it('should answer not found for an unknown departement', async () => {
    await expect(metadataOf('atlantide')).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
  });

  it('should prerender the page of each departement in its region', () => {
    expect(generateStaticParams()).toContainEqual({ region: 'centre-val-de-loire', departement: 'cher' });
  });

  it('should list the lieux of the departement', async () => {
    expect(await pageOf('auvergne-rhone-alpes', 'rhone', {})).toMatchObject({
      props: { paginated: { items: [{ nom: 'Espace numérique de Lyon' }] } }
    });
  });

  it('should export the lieux of the departement with the same filters', async () => {
    expect(await pageOf('centre-val-de-loire', 'cher', { source: 'Coop', page: '2' })).toMatchObject({
      props: { exportHref: '/centre-val-de-loire/cher/lieux/exporter?source=Coop' }
    });
  });

  it('should answer not found for a departement outside the region', async () => {
    await expect(pageOf('bretagne', 'cher', {})).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
  });
});
