import { describe, expect, it } from 'vitest';
import { generateMetadata, generateStaticParams } from './page';

const metadataOf = (region: string) => generateMetadata({ params: Promise.resolve({ region }) });

describe('/[region]', () => {
  it('should title the page after the region', async () => {
    expect(await metadataOf('centre-val-de-loire')).toMatchObject({ title: 'Centre-Val de Loire | Cartographie nationale' });
  });

  it('should answer not found for an unknown region', async () => {
    await expect(metadataOf('atlantide')).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
  });

  it('should prerender the page of each region', () => {
    expect(generateStaticParams()).toContainEqual({ region: 'centre-val-de-loire' });
  });
});
