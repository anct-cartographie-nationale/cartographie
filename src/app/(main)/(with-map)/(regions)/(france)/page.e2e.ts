import { defautsDAccessibilite, expect, marqueursAtteintsAuClavier, test } from '@e2e';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the homepage with regions', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/lieux.*inclusion numérique/);
    await expect(page.getByText('Filtrer par région')).toBeVisible();
    await expect(page.locator('main').getByRole('link', { name: 'Île-de-France', exact: true })).toBeVisible();
  });

  test('should display the list button', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Afficher la liste/ })).toBeVisible();
  });
});

const INTERDIRE_LE_STOCKAGE = `
  for (const stockage of ['localStorage', 'sessionStorage']) {
    Object.defineProperty(window, stockage, {
      get: () => {
        throw new DOMException('Access is denied for this document.', 'SecurityError');
      }
    });
  }
`;

test('affiche la carte quand le navigateur interdit le stockage', async ({ page }) => {
  await page.addInitScript(INTERDIRE_LE_STOCKAGE);
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toContainText(/lieux.*inclusion numérique/);
  await expect(page.locator('canvas')).toBeVisible();

  await page.getByRole('main').getByRole('link', { name: 'Bretagne', exact: true }).click();

  await expect(page).toHaveURL(/\/bretagne/);
  await expect(page.locator('canvas')).toBeVisible();
});

test.describe('Search', () => {
  test.describe.configure({ timeout: 60_000 });

  test('searches and navigates to location', async ({ page }) => {
    await page.goto('/');

    await page.fill('input[placeholder*="postal"]', '75001');

    await expect(page.locator('[role="option"]').first()).toBeVisible({ timeout: 15_000 });

    await page.locator('[role="option"]').first().click();

    await expect(page).not.toHaveURL(/^\/$/);
  });

  test('opens the fiche of the chosen lieu', async ({ page, request }) => {
    const [lieu] = await (await request.get('/api/lieux/search?q=M%C3%A9diath%C3%A8que')).json();
    await page.goto('/');

    await page.getByRole('combobox', { name: 'Rechercher une adresse' }).fill(lieu.nom);
    await page
      .getByRole('option')
      .filter({ has: page.getByText(lieu.nom, { exact: true }) })
      .first()
      .click({ timeout: 15_000 });

    await expect
      .poll(() => decodeURIComponent(new URL(page.url()).pathname).endsWith(`/lieux/${lieu.id}`), { timeout: 30_000 })
      .toBe(true);
  });

  test('leads back to the departement of the searched commune when clearing the search', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('combobox', { name: 'Rechercher une adresse' }).fill('59 rue de Brest Landerneau');
    await Promise.all([
      page.waitForURL(/\/autour\?/),
      page
        .getByRole('option', { name: /^59 Rue de Brest 29800 Landerneau$/i })
        .first()
        .click({ timeout: 15_000 })
    ]);
    await page.getByRole('button', { name: 'Effacer la recherche' }).click();

    await expect(page).toHaveURL('/bretagne/finistere', { timeout: 30_000 });
  });
});

test.describe('Fragilité numérique', () => {
  test('overlays the digital fragility of the departements on demand', async ({ page }) => {
    await page.goto('/');
    const tuileDesDepartements = page.waitForResponse((response) =>
      response.url().includes('/api/fragilite-numerique/department/')
    );

    await page.getByRole('button', { name: 'Les indicateurs' }).click();
    await page.getByRole('button', { name: 'Fragilité numérique' }).click();

    expect((await tuileDesDepartements).status()).toBe(200);
  });
});

test.describe('Geographic Navigation', () => {
  test('navigates from home to region to department to lieu list', async ({ page }) => {
    await page.goto('/');
    await Promise.all([page.waitForURL(/\/ile-de-france$/), page.click('text=Île-de-France')]);

    await page.waitForSelector('h1');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Île-de-France');

    await Promise.all([page.waitForURL(/\/ile-de-france\/seine-et-marne(\?|$)/), page.click('text=Seine-et-Marne')]);

    await Promise.all([page.waitForURL(/\/ile-de-france\/seine-et-marne\/lieux$/), page.click('text=Afficher la liste')]);

    await expect(page.locator('[data-testid="lieu-card"]').first()).toBeVisible();
  });

  test('navigates to lieu detail and back via breadcrumbs', async ({ page }) => {
    await page.goto('/ile-de-france/seine-et-marne/lieux');

    await Promise.all([page.waitForURL(/\/lieux\/.+$/), page.locator('[data-testid="lieu-card"]').first().click()]);

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await Promise.all([page.waitForURL(/\/ile-de-france\/seine-et-marne(\?|$)/), page.click('text=Seine-et-Marne')]);
  });
});

test.describe('Homepage filters', () => {
  test.use({ viewport: { width: 1280, height: 600 } });

  test('should update the region counters on the map without scrolling anything', async ({ page, request }) => {
    await page.goto('/');
    const bretagne = page.locator('a[aria-label^="Bretagne :"]');
    await expect(bretagne).toHaveAttribute('aria-label', /[1-9]\d* lieux/, { timeout: 30_000 });
    const filter = page.getByRole('button', { name: 'Besoins' });
    await expect
      .poll(() => filter.evaluate((button) => Object.keys(button).some((key) => key.startsWith('__reactProps'))))
      .toBe(true);

    await filter.click();
    await page.locator('#services-maitrise-des-outils-numeriques-du-quotidien').check();
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/services=/);

    const stats = await (await request.get(`/api/stats${new URL(page.url()).search}`)).json();
    const expected = stats.regions.find(({ slug }: { slug: string }) => slug === 'bretagne').nombreLieux;
    await expect(bretagne).toHaveAttribute('aria-label', `Bretagne : ${expected} lieux`, { timeout: 30_000 });
    const scrolledElements = await page.evaluate(
      () => [...document.querySelectorAll('*')].filter((element) => element.scrollTop > 0).length
    );
    expect(scrolledElements).toBe(0);
  });
});

test("reste accessible, jusqu'à 320 px de large", async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Filtrer par région')).toBeVisible();
  await expect(page.locator('a[aria-label^="Bretagne :"]')).toHaveAttribute('aria-label', /[1-9]\d* lieux/, {
    timeout: 30_000
  });

  expect(await defautsDAccessibilite(page)).toEqual([]);
});

test.describe('Intégrée dans une iframe', () => {
  test('garde la recherche, la géolocalisation, les filtres et l’aide, sans la marque, le lien d’intégration ni le pied de page', async ({
    page
  }) => {
    await page.goto('/?integration=iframe');

    await expect(page.getByPlaceholder('Code postal, commune, adresse, …')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Besoins' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Aide' })).toBeVisible();
    await expect(page.locator('a[title="Retour à l\'accueil"]')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Intégrer la carte sur votre site' })).toHaveCount(0);
    await expect(page.locator('#fr-footer')).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Liens de navigation rapide' }).getByRole('link')).toHaveText([
      'Contenu'
    ]);
  });

  test('garde le pied de page et son lien d’évitement hors de l’iframe', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('a[title="Retour à l\'accueil"]')).toBeVisible();
    await expect(page.locator('#fr-footer')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Liens de navigation rapide' }).getByRole('link')).toHaveText([
      'Contenu',
      'Pied de page'
    ]);
  });

  test("reste accessible, jusqu'à 320 px de large", async ({ page }) => {
    await page.goto('/?integration=iframe');
    await expect(page.getByText('Filtrer par région')).toBeVisible();
    await expect(page.locator('a[aria-label^="Bretagne :"]')).toHaveAttribute('aria-label', /[1-9]\d* lieux/, {
      timeout: 30_000
    });

    expect(await defautsDAccessibilite(page)).toEqual([]);
  });
});

test("place le menu en haut à droite, l'aide et le lien d'intégration en dessous, sur un petit écran", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const menu = await page.getByRole('button', { name: 'Ouvrir le menu' }).boundingBox();
  const aide = await page.getByRole('button', { name: 'Aide' }).boundingBox();
  const integrer = page.getByRole('link', { name: 'Intégrer la carte sur votre site' });
  await expect(integrer).toBeVisible();
  const lien = await integrer.boundingBox();

  expect((menu?.y ?? 0) + (menu?.height ?? 0)).toBeLessThanOrEqual(aide?.y ?? 0);
  expect(Math.abs((aide?.y ?? 0) + (aide?.height ?? 0) / 2 - (lien?.y ?? 0) - (lien?.height ?? 0) / 2)).toBeLessThan(2);

  await integrer.click();
  await expect(page).toHaveURL('/integrer');
});

test.describe('Couleurs de la charte de l’État', () => {
  for (const { theme, primaire, texte } of [
    { theme: 'light', primaire: '#000091', texte: '#3a3a3a' },
    { theme: 'dark', primaire: '#8585f6', texte: '#cecece' }
  ] as const) {
    test(`remplacent celles de daisyUI en thème ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator('html')).toHaveCSS('--color-primary', primaire);
      await expect(page.locator('html')).toHaveCSS('--color-base-content', texte);
    });
  }
});

test.describe('Régions de la carte', () => {
  test('entoure chaque région atteinte au clavier, sans s’arrêter sur celles hors de la vue', async ({ page }) => {
    await page.goto('/');

    await expect(async () => {
      const { noms, defauts } = await marqueursAtteintsAuClavier(page);
      expect(defauts).toEqual([]);
      expect(noms).toContainEqual(expect.stringMatching(/^Bretagne : /));
      expect(noms).not.toContainEqual(expect.stringMatching(/^Guadeloupe : /));
    }).toPass({ timeout: 45_000 });
  });

  test('ouvre une région avec la touche Entrée', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /^Bretagne : / }).focus();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL('/bretagne');
  });

  test('ouvre une région d’un clic, mais pas en déplaçant la carte depuis son marqueur', async ({ page }) => {
    await page.goto('/');
    const bretagne = page.getByRole('link', { name: /^Bretagne : / });
    await expect(bretagne).toHaveAttribute('tabindex', '0', { timeout: 30_000 });
    await page.waitForTimeout(1000);
    const avant = await bretagne.boundingBox();
    const [x, y] = [(avant?.x ?? 0) + 36, (avant?.y ?? 0) + 36];

    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 60, y + 40, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(1000);

    await expect(page).toHaveURL('/');
    expect((await bretagne.boundingBox())?.x).toBeGreaterThan((avant?.x ?? 0) + 30);

    await bretagne.click();

    await expect(page).toHaveURL('/bretagne');
  });
});
