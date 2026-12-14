import type { ReactElement, ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import Page, { generateMetadata, generateStaticParams } from './page';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const metadataOf = (region: string) => generateMetadata({ params: Promise.resolve({ region }) });

const contentOf = async (page: Promise<ReactNode>): Promise<ReactNode> =>
  ((await page) as ReactElement<{ children: ReactNode }>).props.children;

const pageOf = (region: string, searchParams: Record<string, string>) =>
  contentOf(Page({ params: Promise.resolve({ region }), searchParams: Promise.resolve(searchParams) }));

describe('/[region]/lieux', () => {
  it('should title the page after the region', async () => {
    expect(await metadataOf('centre-val-de-loire')).toMatchObject({
      title: 'Liste des lieux - Centre-Val de Loire | Cartographie nationale'
    });
  });

  it('should answer not found for an unknown region', async () => {
    await expect(metadataOf('atlantide')).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
  });

  it('should prerender the page of each region', async () => {
    expect(await generateStaticParams()).toContainEqual({ region: 'centre-val-de-loire' });
  });

  it('should list the lieux of the region', async () => {
    expect(await pageOf('centre-val-de-loire', {})).toMatchObject({
      props: { paginated: { items: [{ nom: 'France services de Vierzon' }, { nom: 'Médiathèque de Bourges' }] } }
    });
  });

  it('should export the lieux of the region with the same filters', async () => {
    expect(await pageOf('centre-val-de-loire', { source: 'Coop', page: '2' })).toMatchObject({
      props: { exportHref: '/centre-val-de-loire/lieux/exporter?source=Coop' }
    });
  });
});
