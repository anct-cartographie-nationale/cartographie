import type { ReactElement, ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import Page, { generateMetadata } from './page';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const contentOf = async (page: Promise<ReactNode>): Promise<ReactNode> =>
  ((await page) as ReactElement<{ children: ReactNode }>).props.children;

const pageOf = (searchParams: Record<string, string>) =>
  contentOf(Page({ params: Promise.resolve({}), searchParams: Promise.resolve(searchParams) }));

describe('/lieux', () => {
  it('should title the page after France', async () => {
    expect(await generateMetadata()).toMatchObject({ title: 'Liste des lieux - France | Cartographie nationale' });
  });

  it('should list every lieu', async () => {
    expect(await pageOf({})).toMatchObject({ props: { paginated: { totalItems: 3 } } });
  });

  it('should only list the lieux matching the filters', async () => {
    expect(await pageOf({ source: 'Coop' })).toMatchObject({
      props: { paginated: { items: [{ nom: 'Espace numérique de Lyon' }] } }
    });
  });

  it('should export the lieux with the same filters', async () => {
    expect(await pageOf({ source: 'Coop', page: '2' })).toMatchObject({ props: { exportHref: '/lieux/exporter?source=Coop' } });
  });
});
