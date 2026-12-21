import { expect, test } from '@e2e';

test.describe('Mentions légales page', () => {
  test('should display the page with content', async ({ page }) => {
    await page.goto('/mentions-legales');

    await expect(page.getByRole('heading', { level: 1 })).toContainText(/mentions légales/i);
    await expect(page.locator('main')).toBeVisible();
  });
});
