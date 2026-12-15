import { describe, expect, it } from 'vitest';
import { withLegacyRegion } from './with-legacy-region';

const propsWith = (params: Record<string, string>) => ({
  params: Promise.resolve(params),
  searchParams: Promise.resolve({})
});

describe('withLegacyRegion', () => {
  it('should provide the region matching the legacy name', async () => {
    expect(await withLegacyRegion()({}, propsWith({ region: 'Provence-Alpes-C%C3%B4te%20d%27Azur' }))).toMatchObject({
      ctx: { region: { slug: 'provence-alpes-cote-dazur' } }
    });
  });

  it('should redirect to the home page without legacy region', async () => {
    await expect(withLegacyRegion()({}, propsWith({}))).rejects.toMatchObject({ digest: 'NEXT_REDIRECT;replace;/;307;' });
  });

  it('should redirect to the home page for an unknown legacy region', async () => {
    await expect(withLegacyRegion()({}, propsWith({ region: 'Atlantide' }))).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/;307;'
    });
  });
});
