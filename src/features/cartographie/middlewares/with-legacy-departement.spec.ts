import { describe, expect, it } from 'vitest';
import { type Region, regions } from '@/libraries/collectivites';
import { withLegacyDepartement, withLegacyDepartementOnly } from './with-legacy-departement';

const propsWith = (params: Record<string, string>) => ({
  params: Promise.resolve(params),
  searchParams: Promise.resolve({})
});

const bretagne = { region: regions.find(({ slug }) => slug === 'bretagne') as Region };

describe('withLegacyDepartement', () => {
  it('should provide the departement matching the legacy name', async () => {
    expect(await withLegacyDepartement()(bretagne, propsWith({ departement: 'Finist%C3%A8re' }))).toMatchObject({
      ctx: { departement: { code: '29' } }
    });
  });

  it('should redirect to the region page without legacy departement', async () => {
    await expect(withLegacyDepartement()(bretagne, propsWith({}))).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/bretagne;307;'
    });
  });

  it('should redirect to the region page for an unknown legacy departement', async () => {
    await expect(withLegacyDepartement()(bretagne, propsWith({ departement: 'Atlantide' }))).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/bretagne;307;'
    });
  });
});

describe('withLegacyDepartementOnly', () => {
  it('should provide the departement matching the legacy name with its region', async () => {
    expect(await withLegacyDepartementOnly()({}, propsWith({ departement: 'Finist%C3%A8re' }))).toMatchObject({
      ctx: { departement: { code: '29' }, region: { code: '53' } }
    });
  });

  it('should redirect to the home page without legacy departement', async () => {
    await expect(withLegacyDepartementOnly()({}, propsWith({}))).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/;307;'
    });
  });

  it('should redirect to the home page for an unknown legacy departement', async () => {
    await expect(withLegacyDepartementOnly()({}, propsWith({ departement: 'Atlantide' }))).rejects.toMatchObject({
      digest: 'NEXT_REDIRECT;replace;/;307;'
    });
  });
});
