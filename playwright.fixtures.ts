import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { AxeBuilder } from '@axe-core/playwright';
import { test as base, expect, type Page } from '@playwright/test';
import { defautsDeBalisage } from './accessibilite/balisage';

type Script = { url: string; functions: unknown[]; source?: string };

const surLeDisque = ({ url, functions, source }: Script): Script[] => {
  const chemin = decodeURIComponent(new URL(url).pathname);
  if (chemin.includes('/node_modules/')) {
    return [];
  }
  if (chemin.startsWith('/_next/')) {
    return [{ url: pathToFileURL(join('.next', chemin.slice('/_next/'.length))).href, functions }];
  }
  if (chemin.startsWith('/@fs/')) {
    return [{ url: pathToFileURL(chemin.slice('/@fs'.length)).href, functions, ...(source ? { source } : {}) }];
  }
  return [];
};

const SIGNALER_LES_VIOLATIONS = `
  document.addEventListener('securitypolicyviolation', ({ effectiveDirective, blockedURI }) =>
    window.signalerUneViolation(effectiveDirective + ' ' + blockedURI)
  );
`;

const surveillerLaPolitiqueDeSecurite = async (page: Page): Promise<string[]> => {
  const violations: string[] = [];
  await page.exposeFunction('signalerUneViolation', (violation: string) => violations.push(violation));
  await page.addInitScript(SIGNALER_LES_VIOLATIONS);
  return violations;
};

export const test = base.extend<{ couvertureV8: string }>({
  couvertureV8: ['', { option: true }],
  page: async ({ page, couvertureV8 }, use) => {
    const violations = await surveillerLaPolitiqueDeSecurite(page);
    if (!couvertureV8) {
      await use(page);
      expect(violations).toEqual([]);
      return;
    }
    await page.coverage.startJSCoverage({ resetOnNavigation: false });
    await use(page);
    expect(violations).toEqual([]);
    const result = (await page.coverage.stopJSCoverage()).flatMap(surLeDisque);
    await mkdir(couvertureV8, { recursive: true });
    await writeFile(join(couvertureV8, `${randomUUID()}.json`), JSON.stringify({ result }));
  }
});

export { expect, type Page } from '@playwright/test';
export { PAGES_DU_SITE } from './src/generated/plan-du-site';

type Mesure = { _paq?: string[][] };

const COMMANDES_D_UNE_PAGE = ['setCustomUrl', 'setDocumentTitle'];

export const audienceMesuree = (page: Page): Promise<boolean> =>
  page.evaluate(() => Array.isArray((window as unknown as Mesure)._paq));

export const pagesMesurees = async (page: Page): Promise<string[]> => {
  const commandes = await page.evaluate(() => (window as unknown as Mesure)._paq ?? []);
  return commandes.filter(([commande = '']) => COMMANDES_D_UNE_PAGE.includes(commande)).map(([, valeur = '']) => valeur);
};

const REGLES_D_AXE = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const PETIT_ECRAN = { width: 320, height: 800 };

const animationsTerminees = (page: Page): Promise<void> =>
  page.evaluate(async () => {
    const animations = document.getAnimations().filter(({ effect }) => Number.isFinite(effect?.getComputedTiming().endTime));
    await Promise.allSettled(animations.map(({ finished }) => finished));
  });

const defautsDeStructure = (page: Page, enTetesAttendus: number): Promise<string[]> =>
  page.evaluate((attendus) => {
    const decrire = (element: Element): string => element.outerHTML.replaceAll(/\s+/g, ' ').slice(0, 160);
    const visibles = (selecteur: string): Element[] =>
      [...document.querySelectorAll(selecteur)].filter((element) => element.checkVisibility({ visibilityProperty: true }));

    const titresPrincipaux = visibles('h1').length;
    const titres = visibles('h1, h2, h3, h4, h5, h6').map((titre) => ({ niveau: Number(titre.tagName.at(1)), titre }));
    const enTetes = visibles('header, [role="banner"]').filter(
      (enTete) => enTete.matches('[role="banner"]') || enTete.closest('article, aside, main, nav, section') === null
    ).length;

    return [
      ...(enTetes === attendus ? [] : [`${enTetes} en-tête de page au lieu de ${attendus}`]),
      ...(titresPrincipaux === 1 ? [] : [`${titresPrincipaux} titres de niveau 1`]),
      ...titres
        .filter(({ niveau }, rang) => niveau > (titres[rang - 1]?.niveau ?? niveau) + 1)
        .map(({ titre }) => `saut de niveau avant ${decrire(titre)}`),
      ...visibles('nav')
        .filter((nav) => !nav.matches('[aria-label]:not([aria-label=""]), [aria-labelledby]'))
        .map((nav) => `navigation sans nom : ${decrire(nav)}`)
    ];
  }, enTetesAttendus);

const debordements = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const defile = (element: Element): boolean =>
      element === document.documentElement || ['auto', 'scroll'].includes(getComputedStyle(element).overflowX);

    return [...document.querySelectorAll(':not(pre, :has(> table))')]
      .filter((element) => element.checkVisibility() && defile(element) && element.scrollWidth > element.clientWidth + 1)
      .map(
        (element) =>
          `déborde de ${element.scrollWidth - element.clientWidth} px : ${element.outerHTML.replaceAll(/\s+/g, ' ').slice(0, 160)}`
      );
  });

const defautsALaLargeurCourante = async (page: Page, enTetesAttendus: number): Promise<string[]> => {
  await animationsTerminees(page);
  const { violations } = await new AxeBuilder({ page }).withTags(REGLES_D_AXE).analyze();
  return [
    ...(await defautsDeStructure(page, enTetesAttendus)),
    ...(await page.evaluate(defautsDeBalisage)),
    ...violations.flatMap(({ id, nodes }) => nodes.map(({ html }) => `${id} : ${html}`))
  ];
};

export const defautsDAccessibilite = async (page: Page, { enTetesAttendus = 1 } = {}): Promise<string[]> => {
  const surGrandEcran = await defautsALaLargeurCourante(page, enTetesAttendus);
  await page.setViewportSize(PETIT_ECRAN);
  const surPetitEcran = [...(await defautsALaLargeurCourante(page, enTetesAttendus)), ...(await debordements(page))];
  return [...surGrandEcran, ...surPetitEcran.map((defaut) => `à ${PETIT_ECRAN.width} px, ${defaut}`)];
};

type ArretSurUnMarqueur = { nom: string; defauts: string[] };

const marqueurQuiALeFocus = (page: Page): Promise<ArretSurUnMarqueur | undefined> =>
  page.evaluate(() => {
    const element = document.activeElement;
    const carte = element?.closest('.maplibregl-map');
    if (!(element?.closest('.maplibregl-marker') && carte)) {
      return;
    }
    const { left, top, width, height } = element.getBoundingClientRect();
    const cadre = carte.getBoundingClientRect();
    const centre = { x: left + width / 2, y: top + height / 2 };
    const { outlineStyle, outlineWidth } = getComputedStyle(element);
    const horsDeLaCarte =
      centre.x < cadre.left - 1 || centre.x > cadre.right + 1 || centre.y < cadre.top - 1 || centre.y > cadre.bottom + 1;

    return {
      nom: element.getAttribute('aria-label') ?? '',
      defauts: [
        ...(Math.min(width, height) < 24 ? [`mesure ${width} × ${height} px`] : []),
        ...(outlineStyle === 'none' || Number.parseFloat(outlineWidth) < 2 ? ['sans contour'] : []),
        ...(horsDeLaCarte ? ['hors de la carte'] : []),
        ...(carte.scrollTop !== 0 || carte.scrollLeft !== 0 ? ['a fait défiler la carte'] : [])
      ]
    };
  });

const marqueursSuivants = async (page: Page): Promise<ArretSurUnMarqueur[]> => {
  await page.keyboard.press('Tab');
  const arret = await marqueurQuiALeFocus(page);
  return arret ? [arret, ...(await marqueursSuivants(page))] : [];
};

export const marqueursAtteintsAuClavier = async (page: Page): Promise<{ noms: string[]; defauts: string[] }> => {
  await page.locator('canvas.maplibregl-canvas').focus();
  const arrets = await marqueursSuivants(page);
  return {
    noms: arrets.map(({ nom }) => nom),
    defauts: arrets.flatMap(({ nom, defauts }) => defauts.map((defaut) => `${nom} : ${defaut}`))
  };
};
