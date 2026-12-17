import { defautsDAccessibilite, expect, test } from '@e2e';

test.describe("Déclaration d'accessibilité page", () => {
  test('should display the page with content', async ({ page }) => {
    await page.goto('/accessibilite');

    await expect(page.locator('h1')).toContainText(/accessibilité/i);
    await expect(page.locator('main')).toBeVisible();
  });
});

test("reste accessible, jusqu'à 320 px de large", async ({ page }) => {
  await page.goto('/accessibilite');
  await expect(page.locator('h1')).toBeVisible();

  expect(await defautsDAccessibilite(page)).toEqual([]);
});

test("montre le lien d'intégration sans bouton de menu sur un petit écran", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/accessibilite');

  await expect(page.getByRole('link', { name: 'Intégrer la carte sur votre site' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ouvrir le menu' })).toHaveCount(0);
});
