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

const pageOf = (searchParams: Record<string, string>) =>
  contentOf(
    Page({
      params: Promise.resolve({ region: 'centre-val-de-loire', departement: 'cher' }),
      searchParams: Promise.resolve(searchParams)
    })
  );

describe('/[region]/[departement]', () => {
  it('should title the page after the departement', async () => {
    expect(await metadataOf('cher')).toMatchObject({ title: 'Cher | Cartographie nationale' });
  });

  it('should answer not found for an unknown departement', async () => {
    await expect(metadataOf('atlantide')).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
  });

  it('should prerender the page of each departement in its region', () => {
    expect(generateStaticParams()).toContainEqual({ region: 'centre-val-de-loire', departement: 'cher' });
  });

  it('should list the lieux of the departement', async () => {
    expect(await pageOf({})).toMatchObject({
      props: { paginated: { items: [{ nom: 'France services de Vierzon' }, { nom: 'Médiathèque de Bourges' }] } }
    });
  });

  it('should list ten lieux per page', async () => {
    expect(await pageOf({ page: '2' })).toMatchObject({ props: { paginated: { items: [], pageSize: 10 } } });
  });
});
