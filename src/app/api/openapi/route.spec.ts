import { describe, expect, it } from 'vitest';
import { contrat } from '@/libraries/api-publique';
import { GET } from './route';

describe('GET /api/openapi', () => {
  it('should publish the contract of the public api', async () => {
    expect(await GET().json()).toEqual(contrat);
  });
});
