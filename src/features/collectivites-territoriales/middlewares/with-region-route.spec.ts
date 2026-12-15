import { describe, expect, it } from 'vitest';
import { withRegionRoute } from './with-region-route';

describe('withRegionRoute middleware', () => {
  it('should provide the region matching the slug', async () => {
    expect(await withRegionRoute()({ params: { region: 'bretagne' } })).toMatchObject({ ctx: { region: { code: '53' } } });
  });

  it('should answer a bad request without region slug', async () => {
    expect(await withRegionRoute()({ params: {} })).toMatchObject({ status: 400 });
  });

  it('should answer not found for an unknown region slug', async () => {
    expect(await withRegionRoute()({ params: { region: 'atlantide' } })).toMatchObject({ status: 404 });
  });
});
