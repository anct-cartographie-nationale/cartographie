import { describe, expect, it } from 'vitest';
import { avecLeStockage } from './stockage';

const stockageInterdit = (): Storage => {
  throw new DOMException('Access is denied for this document.', 'SecurityError');
};

const stockagePlein = (): Storage => ({
  length: 0,
  clear: () => undefined,
  getItem: () => null,
  key: () => null,
  removeItem: () => undefined,
  setItem: () => {
    throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
  }
});

describe('avecLeStockage', () => {
  it('rend ce que le stockage contient', () => {
    sessionStorage.setItem('zoom', '12');

    expect(
      avecLeStockage(
        () => sessionStorage,
        (stockage) => stockage.getItem('zoom'),
        null
      )
    ).toBe('12');
  });

  it('se passe du stockage quand le navigateur l’interdit', () => {
    expect(avecLeStockage(stockageInterdit, (stockage) => stockage.getItem('zoom'), 'aucun')).toBe('aucun');
  });

  it('se passe du stockage quand il est plein', () => {
    expect(
      avecLeStockage(
        stockagePlein,
        (stockage) => {
          stockage.setItem('zoom', '12');
          return 'enregistré';
        },
        'perdu'
      )
    ).toBe('perdu');
  });
});
