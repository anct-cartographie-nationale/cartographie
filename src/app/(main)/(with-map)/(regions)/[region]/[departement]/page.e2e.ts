import { defautsDAccessibilite, expect, marqueursAtteintsAuClavier, type Page, test } from '@e2e';

const waitForHydration = (page: Page) =>
  page.waitForFunction(() => {
    const link = document.querySelector('main a');
    return link != null && Object.keys(link).some((key) => key.startsWith('__reactProps'));
  });

const pageDeLaListe = (page: Page, numero: number) => page.locator(`[title="Page ${numero}"]`).filter({ visible: true });

const highestScrollTop = (page: Page): Promise<number> =>
  page.evaluate(() => Math.max(...[...document.querySelectorAll('*')].map(({ scrollTop }) => scrollTop)));

test.describe('Department page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/ile-de-france/seine-et-marne');
  });

  test('should come back to the very top when changing page', async ({ page }) => {
    await waitForHydration(page);
    const secondPage = pageDeLaListe(page, 2);

    await secondPage.click();

    await expect(secondPage).toHaveClass(/btn-primary/);
    await expect(page).toHaveURL(/page=2/);
    expect(await highestScrollTop(page)).toBe(0);
  });

  test('should display the department page with lieux list', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/\d+ lieux trouvés/);
    await expect(page.locator('[data-testid="lieu-card"]').first()).toBeVisible();
  });

  test('should display export button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Exporter/ })).toBeVisible();
  });

  test('should navigate to lieu detail', async ({ page }) => {
    await Promise.all([page.waitForURL(/\/lieux\/.+/), page.locator('[data-testid="lieu-card"]').first().click()]);

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('should paginate lieux list', async ({ page }) => {
    await Promise.all([page.waitForURL(/page=2/), pageDeLaListe(page, 2).click()]);

    await expect(page.locator('[data-testid="lieu-card"]').first()).toBeVisible();
  });
});

test.describe('Department page filters', () => {
  test('should update the list without scrolling anything', async ({ page }) => {
    await page.goto('/ile-de-france/seine-et-marne');
    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toContainText(/\d+ lieux/);
    const titleBefore = await title.textContent();
    await expect
      .poll(() =>
        page
          .getByRole('button', { name: 'Besoins' })
          .evaluate((button) => Object.keys(button).some((key) => key.startsWith('__reactProps')))
      )
      .toBe(true);

    await page.getByRole('button', { name: 'Besoins' }).click();
    await page.locator('#services-maitrise-des-outils-numeriques-du-quotidien').check();
    await page.keyboard.press('Escape');

    await expect(page).toHaveURL(/services=/);
    await expect(title).not.toHaveText(titleBefore ?? '');
    await page.waitForTimeout(500);
    const scrolledElements = await page.evaluate(
      () => [...document.querySelectorAll('*')].filter((e) => e.scrollTop > 0).length
    );
    expect(scrolledElements).toBe(0);
  });
});

test.describe('Department page breadcrumbs', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/ile-de-france/seine-et-marne');
  });

  test('should navigate back to region via breadcrumb', async ({ page }) => {
    await Promise.all([
      page.waitForURL(/\/ile-de-france(\?|$)/),
      page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Île-de-France' }).click()
    ]);
  });

  test('should navigate back to France via breadcrumb', async ({ page }) => {
    await Promise.all([page.waitForURL('/'), page.getByRole('link', { name: 'France', exact: true }).click()]);
  });
});

test.describe('Department page 404', () => {
  test('should display 404 for unknown department', async ({ page }) => {
    await page.goto('/ile-de-france/departement-inexistant');

    await expect(page.getByRole('heading', { name: 'Page non trouvée' })).toBeVisible();
  });

  test('should display 404 for department not in region', async ({ page }) => {
    await page.goto('/ile-de-france/ain');

    await expect(page.getByRole('heading', { name: 'Page non trouvée' })).toBeVisible();
  });
});

const traduireCommeLeNavigateur = (page: Page) =>
  page.evaluate(() => {
    const estATraduire = (texte: Node): boolean => {
      const racine = texte.getRootNode();
      const hote = racine instanceof ShadowRoot ? racine.host : texte.parentElement;
      return (
        Boolean(texte.textContent?.trim()) &&
        !texte.parentElement?.closest('script, style, svg, font, [translate="no"]') &&
        !hote?.closest('[translate="no"]')
      );
    };

    const textesDe = (racine: Node): Text[] => {
      const parcours = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
      return Array.from({ length: document.querySelectorAll('*').length * 2 }, () => parcours.nextNode()).filter(
        (noeud): noeud is Text => noeud instanceof Text && estATraduire(noeud)
      );
    };

    const traduire = (racine: Node) => {
      for (const texte of textesDe(racine)) {
        const traduction = document.createElement('font');
        traduction.textContent = texte.textContent;
        texte.replaceWith(traduction);
      }
    };

    const suivre = (racine: Node) => {
      traduire(racine);
      new MutationObserver(() => traduire(racine)).observe(racine, { childList: true, subtree: true });
    };

    suivre(document.body);
    const annonceur = document.querySelector('next-route-announcer')?.shadowRoot;
    if (annonceur) {
      suivre(annonceur);
    }
  });

test('garde la pagination sur une ligne, flèches comprises, à 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/ile-de-france/seine-et-marne?page=5');
  const pagination = page.locator('.join').filter({ visible: true });
  await expect(pagination.getByRole('link', { name: 'Page suivante' })).toBeVisible();

  const hauts = await pagination
    .locator('> *')
    .evaluateAll((elements) => elements.map((element) => Math.round(element.getBoundingClientRect().top)));

  expect(new Set(hauts).size).toBe(1);
});

test.describe('Page traduite par le navigateur', () => {
  test('ouvre la fiche d’un lieu après une première navigation', async ({ page }) => {
    await page.goto('/ile-de-france');
    await waitForHydration(page);
    await expect(page.locator('next-route-announcer')).toBeAttached();
    await traduireCommeLeNavigateur(page);

    await Promise.all([
      page.waitForURL(/\/ile-de-france\/seine-et-marne(\?|$)/),
      page.getByRole('main').getByRole('link', { name: 'Seine-et-Marne' }).click()
    ]);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/\d+ lieux trouvés/);
    await expect(page.locator('next-route-announcer [role="alert"]')).not.toBeEmpty();
    await Promise.all([
      page.waitForURL(/\/seine-et-marne\/lieux\/.+/),
      page.locator('[data-testid="lieu-card"]').first().click()
    ]);

    await expect(page.getByRole('button', { name: 'Copier le lien de la page' })).toBeEnabled();
  });

  test('exporte les lieux', async ({ page }) => {
    await page.goto('/ile-de-france/seine-et-marne');
    await waitForHydration(page);
    await traduireCommeLeNavigateur(page);

    await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter' }).click()]);

    await expect(page.getByRole('button', { name: 'Exporter' })).toBeEnabled();
  });
});

test("reste accessible, jusqu'à 320 px de large", async ({ page }) => {
  await page.goto('/ile-de-france/seine-et-marne');
  await expect(page.locator('[data-testid="lieu-card"]').first()).toBeVisible();
  await expect(page.locator('.maplibregl-marker').first()).toBeVisible({ timeout: 30_000 });

  expect(await defautsDAccessibilite(page)).toEqual([]);
});

test('entoure chaque lieu et chaque groupe de lieux atteint au clavier', async ({ page }) => {
  await page.goto('/ile-de-france/seine-et-marne');

  await expect(async () => {
    const { noms, defauts } = await marqueursAtteintsAuClavier(page);
    expect(defauts).toEqual([]);
    expect(noms).toContainEqual(expect.stringMatching(/^Zoomer sur ce groupe/));
    expect(noms).toContainEqual(expect.not.stringMatching(/^Zoomer sur ce groupe/));
  }).toPass({ timeout: 45_000 });
});

test.describe('Department page HTTP status', () => {
  test('should answer 200 for a department of its region', async ({ request }) => {
    const response = await request.get('/ile-de-france/paris');

    expect(response.status()).toBe(200);
  });

  test('should answer 404 with the not found page for an unknown department', async ({ request }) => {
    const response = await request.get('/ile-de-france/departement-inexistant');

    expect(response.status()).toBe(404);
    expect(await response.text()).toContain('Page non trouvée');
  });

  test('should answer 404 with the not found page for a department outside its region', async ({ request }) => {
    const response = await request.get('/bretagne/paris');

    expect(response.status()).toBe(404);
    expect(await response.text()).toContain('Page non trouvée');
  });
});
