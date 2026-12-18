import { expect, test } from '@e2e';

test.describe('security.txt', () => {
  test('should be served as plain text under /.well-known', async ({ request }) => {
    const response = await request.get('/.well-known/security.txt');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/^text\/plain/);
    expect(await response.text()).toContain('Contact: mailto:carto@inclusion-numerique.anct.gouv.fr');
  });

  test('should redirect the legacy top-level path to /.well-known', async ({ request }) => {
    const response = await request.get('/security.txt', { maxRedirects: 0 });

    expect(response.status()).toBe(308);
    expect(response.headers()['location']).toBe('/.well-known/security.txt');
  });
});
