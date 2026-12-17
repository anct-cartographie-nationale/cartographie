import { defautsDAccessibilite, expect, test } from '@e2e';

test.describe('Plan du site', () => {
  test('mène à un département depuis le pied de page', async ({ page }) => {
    await page.goto('/mentions-legales');
    await page.getByRole('link', { name: 'Plan du site' }).click();

    await expect(page.getByRole('heading', { level: 1, name: 'Plan du site' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'Intégrer la cartographie' })).toBeVisible();

    await page.getByRole('main').getByRole('link', { name: 'Finistère' }).click();

    await expect(page).toHaveURL('/bretagne/finistere');
  });

  test('donne aux moteurs de recherche les pages du site et de chaque territoire', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const chemins = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, adresse = '']) => new URL(adresse).pathname);

    expect(chemins).toEqual(
      expect.arrayContaining(['/', '/lieux', '/bretagne/finistere', '/bretagne/finistere/lieux', '/plan-du-site'])
    );
    expect(chemins).not.toContain('/.well-known/security.txt');
  });

  test('indique le plan du site aux robots, et leur ferme l’API', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();

    expect(robots).toContain('/sitemap.xml');
    expect(robots).toContain('Disallow: /api/');
  });
});

test("reste accessible, jusqu'à 320 px de large", async ({ page }) => {
  await page.goto('/plan-du-site');
  await expect(page.locator('h1')).toBeVisible();

  expect(await defautsDAccessibilite(page)).toEqual([]);
});
