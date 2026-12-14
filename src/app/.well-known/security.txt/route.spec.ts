import { describe, expect, it } from 'vitest';
import { GET } from './route';

describe('GET /.well-known/security.txt', () => {
  it('should tell where to report a vulnerability', async () => {
    expect(await GET().text()).toContain('Contact: mailto:carto@inclusion-numerique.anct.gouv.fr');
  });

  it('should tell when the policy expires', async () => {
    expect(await GET().text()).toContain('Expires: 2027-12-01T00:00:00.000Z');
  });
});
