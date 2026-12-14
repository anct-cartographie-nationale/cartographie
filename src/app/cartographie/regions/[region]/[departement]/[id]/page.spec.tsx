import { describe, expect, it } from 'vitest';
import Page from './page';

describe('/cartographie/regions/[region]/[departement]/[id]', () => {
  it('should redirect to the fiche of the lieu', async () => {
    await expect(
      Page({
        params: Promise.resolve({ region: 'Centre-Val de Loire', departement: 'Cher', id: 'mediatheque-de-bourges' }),
        searchParams: Promise.resolve({})
      })
    ).rejects.toMatchObject({ digest: 'NEXT_REDIRECT;replace;/centre-val-de-loire/cher/lieux/mediatheque-de-bourges;307;' });
  });
});
