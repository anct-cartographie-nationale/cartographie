import type { ReactElement, ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { lieux } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import Page from './page';

provide(LIEUX_SOURCE, inMemoryLieuxSource(lieux));

const contentOf = async (page: Promise<ReactNode>): Promise<ReactNode> =>
  ((await page) as ReactElement<{ children: ReactNode }>).props.children;

const pageOf = (searchParams: Record<string, string>) =>
  contentOf(Page({ params: Promise.resolve({}), searchParams: Promise.resolve(searchParams) }));

describe('/autour', () => {
  it('should list the nearest lieux first', async () => {
    expect(await pageOf({ lat: '45.7676', lng: '4.8364' })).toMatchObject({
      props: {
        paginated: {
          items: [{ nom: 'Espace numérique de Lyon' }, { nom: 'Médiathèque de Bourges' }, { nom: 'France services de Vierzon' }]
        }
      }
    });
  });

  it('should give the distance from the searched address', async () => {
    expect(await pageOf({ lat: '45.7676', lng: '4.8364', adresse: 'Lyon' })).toMatchObject({
      props: { paginated: { items: [{ distance: '0.00' }, expect.anything(), expect.anything()] } }
    });
  });

  it('should answer not found without a position', async () => {
    await expect(pageOf({})).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
  });
});
