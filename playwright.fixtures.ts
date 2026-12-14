import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test as base } from '@playwright/test';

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

export const test = base.extend<{ couvertureV8: string }>({
  couvertureV8: ['', { option: true }],
  page: async ({ page, couvertureV8 }, use) => {
    if (!couvertureV8) {
      await use(page);
      return;
    }
    await page.coverage.startJSCoverage({ resetOnNavigation: false });
    await use(page);
    const result = (await page.coverage.stopJSCoverage()).flatMap(surLeDisque);
    await mkdir(couvertureV8, { recursive: true });
    await writeFile(join(couvertureV8, `${randomUUID()}.json`), JSON.stringify({ result }));
  }
});

export { expect, type Page } from '@playwright/test';
