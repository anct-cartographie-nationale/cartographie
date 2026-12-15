import { expect, test } from '@e2e';

test.describe('Lieu redirect page', () => {
  test('should be redirected by the server, without waiting for the page', async ({ request }) => {
    const [lieu] = await (await request.get('/api/lieux/search?q=M%C3%A9diath%C3%A8que')).json();

    const response = await request.get(`/lieux/${lieu.id}`, { maxRedirects: 0 });

    expect(response.headers()['location']).toMatch(new RegExp(`/lieux/${lieu.id}$`));
  });

  test('should redirect to full path with region and department', async ({ page }) => {
    // First navigate to a lieu detail to get a valid ID
    await page.goto('/ile-de-france/seine-et-marne/lieux');
    await Promise.all([page.waitForURL(/\/lieux\/.+/), page.locator('[data-testid="lieu-card"]').first().click()]);

    // Extract lieu ID from current URL
    const url = page.url();
    const lieuId = url.split('/lieux/')[1];

    // Navigate via /lieux/[id] and verify redirect
    await page.goto(`/lieux/${lieuId}`);

    await expect(page).toHaveURL(/\/ile-de-france\/seine-et-marne\/lieux\//);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('should display 404 for unknown lieu', async ({ page }) => {
    await page.goto('/lieux/lieu-inexistant-12345');

    await expect(page.getByRole('heading', { name: 'Page non trouvée' })).toBeVisible();
  });
});
