import { expect, test } from '@e2e';

test.describe('Gestion des cookies page', () => {
  test('should display the page with content', async ({ page }) => {
    await page.goto('/gestion-des-cookies');

    await expect(page.getByRole('heading', { level: 1 })).toContainText(/cookies/i);
    await expect(page.locator('main')).toBeVisible();
  });

  test('garde dans le stockage local le thème choisi dans les paramètres d’affichage, et l’applique à la visite suivante', async ({
    page
  }) => {
    await page.goto('/gestion-des-cookies');
    await page.getByRole('button', { name: 'Paramètres d’affichage' }).click();
    await page.getByRole('dialog', { name: 'Paramètres d’affichage' }).getByText('Thème sombre').click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');

    await page.reload();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('ferme les paramètres d’affichage avec Échap et rend le focus au bouton qui les a ouverts', async ({ page }) => {
    await page.goto('/gestion-des-cookies');
    const bouton = page.getByRole('button', { name: 'Paramètres d’affichage' });
    await bouton.click();
    await expect(page.getByRole('dialog', { name: 'Paramètres d’affichage' })).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(bouton).toBeFocused();
  });
});
