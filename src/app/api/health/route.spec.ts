import { describe, expect, it } from 'vitest';
import { GET } from './route';

describe('GET /api/health', () => {
  it('should answer that the service is up', async () => {
    expect(await GET().json()).toMatchObject({ status: 'ok' });
  });

  it('should tell that the lieux cache is not built yet', async () => {
    expect(await GET().json()).toMatchObject({ cache: { buildCount: 0, storeBuiltAt: null } });
  });
});
