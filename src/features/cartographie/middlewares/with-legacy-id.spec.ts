import { describe, expect, it } from 'vitest';
import { withLegacyId } from './with-legacy-id';

const propsWith = (params: Record<string, string>) => ({
  params: Promise.resolve(params),
  searchParams: Promise.resolve({})
});

describe('withLegacyId', () => {
  it('should provide the legacy id', async () => {
    expect(await withLegacyId()({}, propsWith({ id: '6403' }))).toStrictEqual({ ctx: { id: '6403' } });
  });

  it('should redirect to the home page without legacy id', async () => {
    await expect(withLegacyId()({}, propsWith({}))).rejects.toMatchObject({ digest: 'NEXT_REDIRECT;replace;/;307;' });
  });
});
