import { describe, expect, it } from 'vitest';
import { withDepartement } from './with-departement-route';

describe('withDepartement route middleware', () => {
  it('should provide the departement matching the slug', async () => {
    expect(await withDepartement()({ params: { departement: 'finistere' } })).toMatchObject({
      ctx: { departement: { code: '29' } }
    });
  });

  it('should provide the departement when it belongs to the region', async () => {
    expect(await withDepartement()({ params: { region: 'bretagne', departement: 'finistere' } })).toMatchObject({
      ctx: { departement: { code: '29' } }
    });
  });

  it('should provide the departement when the region slug is unknown', async () => {
    expect(await withDepartement()({ params: { region: 'atlantide', departement: 'finistere' } })).toMatchObject({
      ctx: { departement: { code: '29' } }
    });
  });

  it('should answer a bad request without departement slug', async () => {
    expect(await withDepartement()({ params: {} })).toMatchObject({ status: 400 });
  });

  it('should answer not found for an unknown departement slug', async () => {
    expect(await withDepartement()({ params: { departement: 'atlantide' } })).toMatchObject({ status: 404 });
  });

  it('should answer not found when the departement is outside the region', async () => {
    expect(await withDepartement()({ params: { region: 'normandie', departement: 'finistere' } })).toMatchObject({
      status: 404
    });
  });
});
