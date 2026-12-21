import { defautsDAccessibilite, expect, marqueursAtteintsAuClavier, type Page, test } from '@e2e';

const lienFrance = (page: Page) =>
  page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'France', exact: true });

const markPageAsLoaded = async (page: Page) => {
  await page.waitForFunction(() => {
    const link = document.querySelector('main a');
    return link != null && Object.keys(link).some((key) => key.startsWith('__reactProps'));
  });
  await page.evaluate(() => {
    document.documentElement.dataset['loaded'] = 'true';
  });
};

const expectNoPageReload = (page: Page) => expect(page.locator('html')).toHaveAttribute('data-loaded', 'true');

const storedZoom = (page: Page): Promise<number | undefined> =>
  page.evaluate(() => JSON.parse(sessionStorage.getItem('mapLocation') ?? '{}').zoom);

test.describe('Region page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/ile-de-france');
  });

  test('should display the region page with departments', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Île-de-France');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/\d+ lieux/);
    await expect(page.getByText('Filtrer par département')).toBeVisible();
    await expect(page.locator('main').getByRole('link', { name: /\(75\) Paris/ })).toBeVisible();
  });

  test('should display the list button', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Afficher la liste/ })).toBeVisible();
  });

  test('should navigate to department page', async ({ page }) => {
    await Promise.all([
      page.waitForURL(/\/ile-de-france\/seine-et-marne(\?|$)/),
      page
        .locator('main')
        .getByRole('link', { name: /Seine-et-Marne/ })
        .click()
    ]);
  });

  test('should navigate to lieux list', async ({ page }) => {
    await Promise.all([
      page.waitForURL(/\/ile-de-france\/lieux/),
      page.getByRole('link', { name: /Afficher la liste/ }).click()
    ]);
  });

  test('should navigate to lieux list without reloading the page', async ({ page }) => {
    await markPageAsLoaded(page);

    await Promise.all([
      page.waitForURL(/\/ile-de-france\/lieux/),
      page.getByRole('link', { name: /Afficher la liste/ }).click()
    ]);

    await expectNoPageReload(page);
  });
});

test.describe('Region page breadcrumbs', () => {
  test('should navigate back to France via breadcrumb', async ({ page }) => {
    await page.goto('/ile-de-france');

    await expect(lienFrance(page)).toBeVisible();

    await Promise.all([page.waitForURL('/'), lienFrance(page).click()]);
  });

  test('should zoom out the map without reloading the page', async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto('/ile-de-france');
    await page.locator('.maplibregl-marker').first().waitFor({ timeout: 45_000 });
    await expect.poll(() => storedZoom(page), { timeout: 30_000 }).toBeGreaterThan(7);
    await markPageAsLoaded(page);

    await Promise.all([page.waitForURL('/'), lienFrance(page).click()]);

    await expect.poll(() => storedZoom(page), { timeout: 30_000 }).toBeLessThan(7);
    await expectNoPageReload(page);
  });
});

test.describe('Region page 404', () => {
  test('should display 404 for unknown region', async ({ page }) => {
    await page.goto('/region-inexistante');

    await expect(page.getByRole('heading', { name: 'Page non trouvée' })).toBeVisible();
  });
});

test("reste accessible, jusqu'à 320 px de large", async ({ page }) => {
  await page.goto('/ile-de-france');
  await expect(page.getByText('Filtrer par département')).toBeVisible();
  await expect(page.locator('.maplibregl-marker').first()).toBeVisible({ timeout: 30_000 });

  expect(await defautsDAccessibilite(page)).toEqual([]);
});

test('entoure chaque département atteint au clavier, sans s’arrêter sur ceux hors de la vue', async ({ page }) => {
  await page.goto('/ile-de-france');

  await expect(async () => {
    const { noms, defauts } = await marqueursAtteintsAuClavier(page);
    expect(defauts).toEqual([]);
    expect(noms).toContainEqual(expect.stringMatching(/^Paris : /));
    expect(noms).not.toContainEqual(expect.stringMatching(/^Bouches-du-Rhône : /));
  }).toPass({ timeout: 45_000 });
});

test.describe('Region page HTTP status', () => {
  test('should answer 200 for a known region', async ({ request }) => {
    const response = await request.get('/bretagne');

    expect(response.status()).toBe(200);
  });

  test('should answer 404 with the not found page for an unknown address', async ({ request }) => {
    const response = await request.get('/nimporte-quoi-xyz');

    expect(response.status()).toBe(404);
    expect(await response.text()).toContain('Page non trouvée');
  });
});
