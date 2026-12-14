import { describe, expect, it } from 'vitest';
import Page from './page';

describe('/cartographie/[id]/details', () => {
  it('should redirect to the fiche of the lieu', async () => {
    await expect(
      Page({ params: Promise.resolve({ id: 'mediatheque-de-bourges' }), searchParams: Promise.resolve({}) })
    ).rejects.toMatchObject({ digest: 'NEXT_REDIRECT;replace;/lieux/mediatheque-de-bourges;307;' });
  });
});
