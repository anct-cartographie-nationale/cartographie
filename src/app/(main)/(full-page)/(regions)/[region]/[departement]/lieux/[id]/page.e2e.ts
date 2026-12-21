import { defautsDAccessibilite, expect, type Page, test } from '@e2e';

test.describe('Lieu detail HTML', () => {
  test('should send the lieu only once', async ({ page, request }) => {
    await page.goto('/ile-de-france/seine-et-marne/lieux');
    const href = await page.locator('a:has([data-testid="lieu-card"])').first().getAttribute('href');

    const html = await (await request.get(href ?? '')).text();

    expect(html.match(/<h1/g)).toHaveLength(1);
  });
});

const openEditModal = async (page: Page) => {
  const button = page.getByRole('button', { name: 'Modifier les informations de ce lieu' });
  const modal = page.getByRole('dialog', { name: 'Modifier les informations de ce lieu' });
  await expect(async () => {
    if (!(await modal.isVisible())) {
      await button.click();
    }
    await expect(modal).toBeVisible({ timeout: 1000 });
  }).toPass();
};

test.describe('Lieu detail page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/ile-de-france/seine-et-marne/lieux');
    await Promise.all([page.waitForURL(/\/lieux\/.+/), page.locator('[data-testid="lieu-card"]').first().click()]);
  });

  test('should display the lieu name', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('should display back to list button', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Retour à la liste/ })).toBeVisible();
  });

  test('should offer to edit the lieu on La Coop and on Mon Inclusion Numérique', async ({ page }) => {
    const lieuId = new URL(page.url()).pathname.split('/').at(-1);
    await openEditModal(page);

    const modal = page.getByRole('dialog', { name: 'Modifier les informations de ce lieu' });
    await expect(modal.getByRole('link', { name: /Modifier sur La Coop/ })).toHaveAttribute(
      'href',
      `https://coop-numerique.anct.gouv.fr/coop/lieux-activite/registre/${lieuId}`
    );
    await expect(modal.getByRole('link', { name: /Modifier sur MIN/ })).toHaveAttribute(
      'href',
      `https://mon.inclusion-numerique.anct.gouv.fr/lieu/${lieuId}`
    );
  });

  test('should ask which information is wrong before sending a report', async ({ page }) => {
    await openEditModal(page);
    await page.getByRole('button', { name: 'Signaler une erreur' }).click();

    const modal = page.getByRole('dialog', { name: 'Signaler une erreur' });
    await modal.getByRole('button', { name: 'Envoyer le signalement' }).click();
    await expect(modal.getByText('Sélectionnez au moins une information inexacte')).toBeVisible();

    await modal.getByRole('button', { name: 'Retour' }).click();
    await expect(page.getByRole('dialog', { name: 'Modifier les informations de ce lieu' })).toBeVisible();
  });

  test('should display copy link button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Copier le lien/ })).toBeVisible();
  });

  test('should navigate back to list', async ({ page }) => {
    await Promise.all([
      page.waitForURL(/\/ile-de-france\/seine-et-marne\/lieux(\?|$)/),
      page.getByRole('link', { name: /Retour à la liste/ }).click()
    ]);
  });
});

test.describe('Lieu detail page breadcrumbs', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/ile-de-france/seine-et-marne/lieux');
    await Promise.all([page.waitForURL(/\/lieux\/.+/), page.locator('[data-testid="lieu-card"]').first().click()]);
  });

  test('should navigate to department via breadcrumb', async ({ page }) => {
    await Promise.all([
      page.waitForURL(/\/ile-de-france\/seine-et-marne(\?|$)/),
      page.getByRole('link', { name: 'Seine-et-Marne' }).click()
    ]);
  });

  test('should navigate to region via breadcrumb', async ({ page }) => {
    await Promise.all([page.waitForURL(/\/ile-de-france(\?|$)/), page.getByRole('link', { name: 'Île-de-France' }).click()]);
  });

  test('should navigate to France via breadcrumb', async ({ page }) => {
    await Promise.all([page.waitForURL('/'), page.getByRole('link', { name: 'France', exact: true }).click()]);
  });
});

test.describe('Lieu detail page 404', () => {
  test('should display 404 for unknown lieu', async ({ page }) => {
    await page.goto('/ile-de-france/seine-et-marne/lieux/lieu-inexistant-12345');

    await expect(page.getByRole('heading', { name: 'Page non trouvée' })).toBeVisible();
  });
});

test.describe('Lieu detail page opened directly', () => {
  test('should go back to the filtered list after applying a filter on the fiche', async ({ page }) => {
    await page.goto('/bretagne/finistere/lieux/269');
    const filter = page.getByRole('button', { name: 'Besoins' });
    await expect
      .poll(() => filter.evaluate((button) => Object.keys(button).some((key) => key.startsWith('__reactProps'))))
      .toBe(true);

    await filter.click();
    await page.locator('#services-maitrise-des-outils-numeriques-du-quotidien').check();
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/\/lieux\/269\?services=/);

    const backLink = page.getByRole('link', { name: /Retour à la liste/ });
    await expect(backLink).toHaveAttribute('href', /services=/);
    await backLink.click();

    await expect(page).toHaveURL(/\/bretagne\/finistere\?services=/);
  });
});

test.describe('Lieu detail page freshness', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/bretagne/finistere/lieux/269');
  });

  const badge = (page: Page) => page.getByRole('button', { name: /^(À jour|À surveiller|À vérifier|À actualiser)$/ });

  test('should display the freshness badge and where the information comes from', async ({ page }) => {
    await expect(badge(page)).toBeVisible();
    await expect(page.locator('main')).toContainText(/Mise à jour le \d{2}\/\d{2}\/\d{4} · Via /);
  });

  test('should explain the badge on focus and close the explanation with Escape', async ({ page }) => {
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toHaveCount(0);

    await badge(page).focus();
    await expect(tooltip).toContainText(/Informations/);
    await expect(badge(page)).toHaveAttribute('aria-describedby', /.+/);

    await page.keyboard.press('Escape');
    await expect(tooltip).toHaveCount(0);
  });

  const waitForBadgeHydration = (page: Page) =>
    expect
      .poll(() => badge(page).evaluate((button) => Object.keys(button).some((key) => key.startsWith('__reactProps'))), {
        timeout: 30_000
      })
      .toBe(true);

  test('should explain the badge on hover and let the pointer reach the explanation', async ({ page }) => {
    await waitForBadgeHydration(page);

    await badge(page).hover();
    const explanation = page.locator('[data-radix-popper-content-wrapper]');
    await expect(explanation).toContainText(/Informations/);

    await explanation.hover();
    await expect(explanation).toBeVisible();
  });
});

test.describe('Lieu detail page freshness on a touch screen', () => {
  test.use({ hasTouch: true });

  test('should explain the badge on tap and close the explanation when tapping elsewhere', async ({ page }) => {
    await page.goto('/bretagne/finistere/lieux/269');
    const explanation = page.locator('[data-radix-popper-content-wrapper]');

    await page.getByRole('button', { name: /^(À jour|À surveiller|À vérifier|À actualiser)$/ }).tap();
    await expect(explanation).toContainText(/Informations/);

    await page.getByRole('heading', { level: 1 }).tap();
    await expect(explanation).toHaveCount(0);
  });
});

test("la fiche reste accessible, jusqu'à 320 px de large", async ({ page }) => {
  await page.goto('/ile-de-france/seine-et-marne/lieux');
  await Promise.all([page.waitForURL(/\/lieux\/.+/), page.locator('[data-testid="lieu-card"]').first().click()]);
  await expect(page.getByRole('link', { name: /Retour à la liste/ })).toBeVisible();

  expect(await defautsDAccessibilite(page)).toEqual([]);
});

test("la page 404 reste accessible, jusqu'à 320 px de large", async ({ page }) => {
  await page.goto('/ile-de-france/seine-et-marne/lieux/lieu-inexistant-12345');
  await expect(page.getByRole('heading', { name: 'Page non trouvée' })).toBeVisible();

  expect(await defautsDAccessibilite(page)).toEqual([]);
});

test.describe('Lieu detail HTTP status', () => {
  test('should answer 200 for a known lieu', async ({ page, request }) => {
    await page.goto('/ile-de-france/seine-et-marne/lieux');
    const href = await page.locator('main a:has([data-testid="lieu-card"])').first().getAttribute('href');

    const response = await request.get(href ?? '');

    expect(response.status()).toBe(200);
  });

  test('should answer 404 with the not found page for an unknown lieu', async ({ request }) => {
    const response = await request.get('/ile-de-france/paris/lieux/lieu-inexistant');

    expect(response.status()).toBe(404);
    expect(await response.text()).toContain('Page non trouvée');
  });
});
