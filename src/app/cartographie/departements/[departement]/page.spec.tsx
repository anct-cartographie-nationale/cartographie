import { describe, expect, it } from 'vitest';
import Page from './page';

const pageOf = (departement: string) => Page({ params: Promise.resolve({ departement }), searchParams: Promise.resolve({}) });

describe('/cartographie/departements/[departement]', () => {
  it('should redirect to the page of the departement in its region', async () => {
    await expect(pageOf('Cher')).rejects.toMatchObject({ digest: 'NEXT_REDIRECT;replace;/centre-val-de-loire/cher;307;' });
  });

  it('should redirect to the home page for an unknown departement', async () => {
    await expect(pageOf('Atlantide')).rejects.toMatchObject({ digest: 'NEXT_REDIRECT;replace;/;307;' });
  });
});
