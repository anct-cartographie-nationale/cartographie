import type { ReactElement, ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { franceServicesDeVierzon, mediathequeDeBourges } from '@/features/lieux-inclusion-numerique/fixtures/lieux';
import { provide } from '@/libraries/injection';
import { inMemoryLieuxSource, LIEUX_SOURCE } from '@/libraries/lieux-cache';
import Page, { generateMetadata } from './page';

provide(
  LIEUX_SOURCE,
  inMemoryLieuxSource([mediathequeDeBourges, { ...franceServicesDeVierzon, id_cartographie_nationale: 'ancien-identifiant' }])
);

const metadataOf = (id: string) =>
  generateMetadata({ params: Promise.resolve({ region: 'centre-val-de-loire', departement: 'cher', id }) });

const pageOf = (id: string, searchParams: Record<string, string>) =>
  Page({
    params: Promise.resolve({ region: 'centre-val-de-loire', departement: 'cher', id }),
    searchParams: Promise.resolve(searchParams)
  });

const contentOf = async (page: Promise<ReactNode>): Promise<ReactNode> =>
  ((await page) as ReactElement<{ children: ReactNode }>).props.children;

const ficheOf = (id: string) => contentOf(contentOf(contentOf(pageOf(id, {}))));

describe('/[region]/[departement]/lieux/[id]', () => {
  it('should title the page after the lieu', async () => {
    expect(await metadataOf('mediatheque-de-bourges')).toMatchObject({
      title: 'Fiche du lieu - Médiathèque de Bourges | Cartographie nationale'
    });
  });

  it('should title the page of an unknown lieu', async () => {
    expect(await metadataOf('lieu-inconnu')).toMatchObject({
      title: 'Fiche du lieu - Lieu introuvable | Cartographie nationale'
    });
  });

  it('should show the fiche of the lieu', async () => {
    expect(await ficheOf('mediatheque-de-bourges')).toMatchObject({
      props: { lieu: { nom: 'Médiathèque de Bourges' }, lieuUrl: '/centre-val-de-loire/cher/lieux/mediatheque-de-bourges' }
    });
  });

  it('should answer not found for an unknown lieu', async () => {
    await expect(pageOf('lieu-inconnu', {})).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
  });

  it('should redirect permanently from the former identifier of the lieu', async () => {
    await expect(pageOf('ancien-identifiant', { source: 'Coop' })).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/centre-val-de-loire/cher/lieux/france-services-de-vierzon?source=Coop;308;'
    });
  });
});
