import { describe, expect, it } from 'vitest';
import Page from './page';

const pageOf = (region: string) => Page({ params: Promise.resolve({ region }), searchParams: Promise.resolve({}) });

describe('/cartographie/regions/[region]', () => {
  it('should redirect to the page of the region', async () => {
    await expect(pageOf('Centre-Val%20de%20Loire')).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/centre-val-de-loire;307;'
    });
  });

  it('should redirect to the home page for an unknown region', async () => {
    await expect(pageOf('Atlantide')).rejects.toMatchObject({ digest: 'NEXT_REDIRECT;replace;/;307;' });
  });
});
