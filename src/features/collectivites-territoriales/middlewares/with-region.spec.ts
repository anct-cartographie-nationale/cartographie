import { describe, expect, it } from 'vitest';
import { withRegion } from './with-region';

const propsWith = (params: Record<string, string>) => ({
  params: Promise.resolve(params),
  searchParams: Promise.resolve({})
});

describe('withRegion page middleware', () => {
  it('should provide the region matching the slug', async () => {
    expect(await withRegion()({}, propsWith({ region: 'bretagne' }))).toMatchObject({ ctx: { region: { code: '53' } } });
  });

  it('should not find a page without region slug', async () => {
    await expect(withRegion()({}, propsWith({}))).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
  });

  it('should not find a page for an unknown region slug', async () => {
    await expect(withRegion()({}, propsWith({ region: 'atlantide' }))).rejects.toMatchObject({
      digest: 'NEXT_HTTP_ERROR_FALLBACK;404'
    });
  });
});
