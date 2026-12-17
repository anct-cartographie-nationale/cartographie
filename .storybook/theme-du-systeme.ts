import type { BrowserCommand } from 'vitest/node';

export type Theme = 'light' | 'dark';

export const choisirLeThemeDuSysteme: BrowserCommand<[theme: Theme]> = ({ page }, theme) =>
  page.emulateMedia({ colorScheme: theme });
