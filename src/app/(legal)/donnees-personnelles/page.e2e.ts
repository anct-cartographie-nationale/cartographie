import { defautsDAccessibilite, expect, test } from '@e2e';

test.describe('Données personnelles page', () => {
  test('should display the page with content', async ({ page }) => {
    await page.goto('/donnees-personnelles');

    await expect(page.locator('h1')).toContainText(/données personnelles/i);
    await expect(page.locator('main')).toBeVisible();
  });
});

test("reste accessible, jusqu'à 320 px de large", async ({ page }) => {
  await page.goto('/donnees-personnelles');
  await expect(page.locator('h1')).toBeVisible();

  expect(await defautsDAccessibilite(page)).toEqual([]);
});
