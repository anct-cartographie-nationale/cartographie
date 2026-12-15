import { describe, expect, it } from 'vitest';
import { destinationDeLAdresse, hrefApresEffacement, natureDeLAdresse } from './search-address.presenter';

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

describe('destinationDeLAdresse', () => {
  const mairie = { label: '11 rue Jacques Rimbault, Bourges', citycode: '18033', x: 47.081, y: 2.398 };

  it('should open the lieu and centre the map on it', () => {
    expect(destinationDeLAdresse({ ...mairie, lieuId: 'mediatheque' }, new URLSearchParams('services=Aide'))).toStrictEqual({
      chemin: '/lieux/mediatheque',
      recentrage: { commune: '18033', centre: [2.398, 47.081] }
    });
  });

  it('should open a lieu without coordinates', () => {
    expect(
      destinationDeLAdresse({ lieuId: 'mediatheque', label: 'Bourges', citycode: '18033' }, new URLSearchParams())
    ).toStrictEqual({ chemin: '/lieux/mediatheque' });
  });

  it('should list the lieux around the address, filters kept', () => {
    expect(destinationDeLAdresse(mairie, new URLSearchParams('services=Aide&page=2'))).toStrictEqual({
      chemin: '/autour?services=Aide&lat=47.081&lng=2.398&adresse=11+rue+Jacques+Rimbault%2C+Bourges&commune=18033',
      focus: '47.081,2.398'
    });
  });

  it('should lead nowhere for an address without coordinates', () => {
    expect(destinationDeLAdresse({ label: 'Bourges', citycode: '18033' }, new URLSearchParams())).toBeUndefined();
  });

  it('should lead nowhere for an address without longitude', () => {
    expect(destinationDeLAdresse({ label: 'Bourges', citycode: '18033', x: 47.081 }, new URLSearchParams())).toBeUndefined();
  });

  it('should not centre the map on a lieu without longitude', () => {
    expect(
      destinationDeLAdresse({ lieuId: 'mediatheque', label: 'Bourges', citycode: '18033', x: 47.081 }, new URLSearchParams())
    ).toStrictEqual({ chemin: '/lieux/mediatheque' });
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
