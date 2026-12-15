import { describe, expect, it } from 'vitest';
import { hrefApresEffacement, natureDeLAdresse } from './search-address.presenter';

const RECHERCHE_A_LANDERNEAU = 'lat=48.450798&lng=-4.257626&adresse=59+rue+de+Brest&commune=29103';

describe('natureDeLAdresse', () => {
  it('should be a lieu when the suggestion has a lieu', () => {
    expect(natureDeLAdresse({ lieuId: 'mediatheque-de-bourges', citycode: '18033' })).toBe('lieu');
  });

  it('should be a commune when the suggestion has a commune code', () => {
    expect(natureDeLAdresse({ citycode: '18033' })).toBe('commune');
  });

  it('should be an adresse without a commune code', () => {
    expect(natureDeLAdresse({ citycode: '' })).toBe('adresse');
  });
});

describe('hrefApresEffacement', () => {
  it('should lead back to the departement of the searched commune', () => {
    expect(hrefApresEffacement('/autour', '29103', new URLSearchParams(RECHERCHE_A_LANDERNEAU))).toBe('/bretagne/finistere');
  });

  it('should keep the filters but not the page', () => {
    expect(hrefApresEffacement('/autour', '29103', new URLSearchParams(`services=Aide&${RECHERCHE_A_LANDERNEAU}&page=2`))).toBe(
      '/bretagne/finistere?services=Aide'
    );
  });

  it('should lead back to France without a searched commune', () => {
    expect(hrefApresEffacement('/autour', undefined, new URLSearchParams())).toBe('/');
  });

  it('should lead back to France for an unknown commune', () => {
    expect(hrefApresEffacement('/autour', '00000', new URLSearchParams())).toBe('/');
  });

  it('should not leave a page other than the lieux around', () => {
    expect(hrefApresEffacement('/bretagne/finistere', '29103', new URLSearchParams())).toBeUndefined();
  });
});
