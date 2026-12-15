import { describe, expect, it } from 'vitest';
import { withDepartement } from './with-departement';

const propsWith = (params: Record<string, string>) => ({
  params: Promise.resolve(params),
  searchParams: Promise.resolve({})
});

describe('withDepartement page middleware', () => {
  it('should provide the departement matching the slug', async () => {
    expect(await withDepartement()({}, propsWith({ departement: 'finistere' }))).toMatchObject({
      ctx: { departement: { code: '29' } }
    });
  });

  it('should provide the departement when it belongs to the region', async () => {
    expect(await withDepartement()({}, propsWith({ region: 'bretagne', departement: 'finistere' }))).toMatchObject({
      ctx: { departement: { code: '29' } }
    });
  });

  it('should provide the departement when the region slug is unknown', async () => {
    expect(await withDepartement()({}, propsWith({ region: 'atlantide', departement: 'finistere' }))).toMatchObject({
      ctx: { departement: { code: '29' } }
    });
  });

  it('should not find a page without departement slug', async () => {
    await expect(withDepartement()({}, propsWith({}))).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
  });

  it('should not find a page for an unknown departement slug', async () => {
    await expect(withDepartement()({}, propsWith({ departement: 'atlantide' }))).rejects.toMatchObject({
      digest: 'NEXT_HTTP_ERROR_FALLBACK;404'
    });
  });

  it('should not find a page when the departement is outside the region', async () => {
    await expect(withDepartement()({}, propsWith({ region: 'normandie', departement: 'finistere' }))).rejects.toMatchObject({
      digest: 'NEXT_HTTP_ERROR_FALLBACK;404'
    });
  });
});
