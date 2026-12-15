import { describe, expect, it } from 'vitest';
import { appPageTitle } from './app-page-title.util';

describe('appPageTitle', () => {
  it('should be the application name without page title', () => {
    expect(appPageTitle('Cartographie')()).toBe('Cartographie');
  });

  it('should put a page title before the application name', () => {
    expect(appPageTitle('Cartographie')('Liste des lieux')).toBe('Liste des lieux | Cartographie');
  });

  it('should join page titles before the application name', () => {
    expect(appPageTitle('Cartographie')('Liste des lieux', 'France')).toBe('Liste des lieux - France | Cartographie');
  });
});
