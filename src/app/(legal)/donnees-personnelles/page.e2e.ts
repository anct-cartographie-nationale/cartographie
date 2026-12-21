import { expect, test } from '@e2e';

test.describe('Données personnelles page', () => {
  test('should display the page with content', async ({ page }) => {
    await page.goto('/donnees-personnelles');

    await expect(page.getByRole('heading', { level: 1 })).toContainText(/données personnelles/i);
    await expect(page.locator('main')).toBeVisible();
  });
});
