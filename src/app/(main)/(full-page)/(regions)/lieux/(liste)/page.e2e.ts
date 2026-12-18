import { expect, type Page, test } from '@e2e';

test.describe('Lieux list page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/lieux');
  });

  test('should display the lieux list', async ({ page }) => {
    await expect(page.locator('[data-testid="lieu-card"]').first()).toBeVisible();
  });

  test('applies filters and updates list', async ({ page }) => {
    await page.click('button:has-text("Besoins")');

    await page.waitForSelector('#services-maitrise-des-outils-numeriques-du-quotidien');
    await page.check('#services-maitrise-des-outils-numeriques-du-quotidien');

    await page.keyboard.press('Escape');

    await expect(page.locator('.indicator-item')).toContainText('1');

    await expect(page).toHaveURL(/services=/);
  });

  test('pagination navigates between pages', async ({ page }) => {
    await expect(page.locator('[data-testid="lieu-card"]').first()).toBeVisible();

    await Promise.all([page.waitForURL(/page=2/), page.locator('[title="Page 2"]').filter({ visible: true }).click()]);

    await expect(page.locator('[data-testid="lieu-card"]').first()).toBeVisible();
  });
});

test.describe('Lieux list page edge cases', () => {
  test('should handle invalid filter values gracefully', async ({ page }) => {
    const response = await page.goto('/lieux?accessibilite=valeur_invalide');

    expect(response?.status()).toBe(200);
    await expect(page.locator('[data-testid="lieu-card"]').first()).toBeVisible();
  });

  test('should handle negative page number', async ({ page }) => {
    const response = await page.goto('/lieux?page=-1');

    expect(response?.status()).toBe(200);
    await expect(page.locator('[data-testid="lieu-card"]').first()).toBeVisible();
  });

  test('should handle page number beyond results', async ({ page }) => {
    const response = await page.goto('/lieux?page=999999');

    expect(response?.status()).toBe(200);
    await expect(page.locator('[data-testid="lieu-card"]')).toHaveCount(0);
  });
});

test.describe('Lieux list page font', () => {
  const POLICE_MARIANNE = /marianne/i;

  const policesDe = (page: Page): Promise<string[]> =>
    page.evaluate(() =>
      [document.body, document.querySelector('[data-testid="lieu-card"]')].map((element) =>
        element ? getComputedStyle(element).fontFamily : ''
      )
    );

  const etatsDesPolicesMarianne = (page: Page): Promise<string[]> =>
    page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts]
        .filter((police) => /marianne/i.test(police.family) && !/fallback/i.test(police.family))
        .map((police) => police.status);
    });

  test('displays the site in the Marianne font', async ({ page }) => {
    await page.goto('/lieux');

    await expect(page.locator('[data-testid="lieu-card"]').first()).toBeVisible();
    for (const police of await policesDe(page)) {
      expect(police).toMatch(POLICE_MARIANNE);
    }
    expect(await etatsDesPolicesMarianne(page)).toContain('loaded');
  });

  test('keeps the host font and loads no Marianne file in iframe mode', async ({ page }) => {
    const fichiersDePolice: string[] = [];
    page.on('request', (requete) => {
      if (/\.(woff2?|ttf|otf)$/.test(new URL(requete.url()).pathname)) {
        fichiersDePolice.push(requete.url());
      }
    });

    await page.goto('/lieux?integration=iframe');

    await expect(page.locator('[data-testid="lieu-card"]').first()).toBeVisible();
    for (const police of await policesDe(page)) {
      expect(police).not.toMatch(POLICE_MARIANNE);
    }
    await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(0);
    expect(await etatsDesPolicesMarianne(page)).not.toContain('loaded');
    expect(fichiersDePolice).toEqual([]);
  });

  test('displays the filter panels, mounted outside the page, in the Marianne font', async ({ page }) => {
    await page.goto('/lieux');

    await page.click('button:has-text("Besoins")');
    const panneau = page.locator('[data-radix-popper-content-wrapper]').first();
    await expect(panneau).toBeVisible();

    expect(await panneau.evaluate((element) => element.parentElement === document.body)).toBe(true);
    expect(await panneau.evaluate((element) => getComputedStyle(element).fontFamily)).toMatch(POLICE_MARIANNE);
  });

  test('lets other sites show the list in an iframe only in iframe mode', async ({ request }) => {
    const surLeSite = await request.get('/lieux');
    const enModeIframe = await request.get('/lieux?integration=iframe');

    expect(surLeSite.headers()['x-frame-options']).toBe('SAMEORIGIN');
    expect(enModeIframe.headers()['x-frame-options']).toBeUndefined();
  });

  test('opens the legal pages in a new tab from iframe mode, out of the third-party frame', async ({ page }) => {
    await page.goto('/lieux?integration=iframe');

    for (const nom of ['Plan du site', 'Mentions légales', 'Données personnelles', 'Gestion des cookies']) {
      await expect(page.getByRole('link', { name: nom })).toHaveAttribute('target', '_blank');
    }
  });
});
