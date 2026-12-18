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
    await expect(page.getByRole('link', { name: 'Mentions légales' })).toHaveAttribute('target', '_blank');
  });
});
