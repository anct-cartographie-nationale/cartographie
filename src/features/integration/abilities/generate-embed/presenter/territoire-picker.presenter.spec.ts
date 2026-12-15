import { describe, expect, it } from 'vitest';
import { sortedByCode, sortedByNom } from './territoire-picker.presenter';

describe('sortedByNom', () => {
  it('should sort the territories by name in french order', () => {
    expect(sortedByNom([{ nom: 'Occitanie' }, { nom: 'Île-de-France' }, { nom: 'Bretagne' }])).toStrictEqual([
      { nom: 'Bretagne' },
      { nom: 'Île-de-France' },
      { nom: 'Occitanie' }
    ]);
  });

  it('should leave the given territories untouched', () => {
    const territoires = [{ nom: 'Occitanie' }, { nom: 'Bretagne' }];

    sortedByNom(territoires);

    expect(territoires).toStrictEqual([{ nom: 'Occitanie' }, { nom: 'Bretagne' }]);
  });
});

describe('sortedByCode', () => {
  it('should sort the territories by code in numeric order', () => {
    expect(sortedByCode([{ code: '971' }, { code: '2A' }, { code: '10' }, { code: '9' }])).toStrictEqual([
      { code: '2A' },
      { code: '9' },
      { code: '10' },
      { code: '971' }
    ]);
  });

  it('should leave the given territories untouched', () => {
    const territoires = [{ code: '10' }, { code: '9' }];

    sortedByCode(territoires);

    expect(territoires).toStrictEqual([{ code: '10' }, { code: '9' }]);
  });
});
