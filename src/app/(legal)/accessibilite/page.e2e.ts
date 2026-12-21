import { expect, test } from '@e2e';

test.describe("Déclaration d'accessibilité page", () => {
  test('should display the page with content', async ({ page }) => {
    await page.goto('/accessibilite');

    await expect(page.getByRole('heading', { level: 1 })).toContainText(/accessibilité/i);
    await expect(page.locator('main')).toBeVisible();
  });
});

test("montre le lien d'intégration sans bouton de menu sur un petit écran", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/accessibilite');

  await expect(page.getByRole('link', { name: 'Intégrer la carte sur votre site' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ouvrir le menu' })).toHaveCount(0);
});
