import { describe, expect, it } from 'vitest';
import Page from './page';

const pageOf = (region: string, departement: string) =>
  Page({ params: Promise.resolve({ region, departement }), searchParams: Promise.resolve({}) });

describe('/cartographie/regions/[region]/[departement]', () => {
  it('should redirect to the page of the departement', async () => {
    await expect(pageOf('Auvergne-Rhône-Alpes', 'Rhône')).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/auvergne-rhone-alpes/rhone;307;'
    });
  });

  it('should redirect to the page of the region for an unknown departement', async () => {
    await expect(pageOf('Auvergne-Rhône-Alpes', 'Atlantide')).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/auvergne-rhone-alpes;307;'
    });
  });
});
