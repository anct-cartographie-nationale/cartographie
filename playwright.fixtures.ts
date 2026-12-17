import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test as base, expect, type Page } from '@playwright/test';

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

type Mesure = { _paq?: string[][] };

const COMMANDES_D_UNE_PAGE = ['setCustomUrl', 'setDocumentTitle'];

export const audienceMesuree = (page: Page): Promise<boolean> =>
  page.evaluate(() => Array.isArray((window as unknown as Mesure)._paq));

export const pagesMesurees = async (page: Page): Promise<string[]> => {
  const commandes = await page.evaluate(() => (window as unknown as Mesure)._paq ?? []);
  return commandes.filter(([commande = '']) => COMMANDES_D_UNE_PAGE.includes(commande)).map(([, valeur = '']) => valeur);
};
