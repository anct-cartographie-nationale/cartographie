import { describe, expect, it } from 'vitest';
import { suiteDeLaGeolocalisation } from './position-partagee.presenter';

const FILTRES = new URLSearchParams('services=Aide&page=2');

describe('suiteDeLaGeolocalisation', () => {
  it('should list the lieux around the position, filters kept', () => {
    expect(suiteDeLaGeolocalisation({ statut: 'trouvee', latitude: 47.081, longitude: 2.398 }, FILTRES)).toStrictEqual({
      chemin: '/autour?services=Aide&lat=47.081&lng=2.398&geolocalise=1',
      focus: '47.081,2.398'
    });
  });

  it('should tell that the position was not found', () => {
    expect(suiteDeLaGeolocalisation({ statut: 'introuvable' }, FILTRES)).toStrictEqual({
      message: 'Impossible de vous géolocaliser.'
    });
  });

  it('should tell that the browser has no geolocation', () => {
    expect(suiteDeLaGeolocalisation({ statut: 'non-supportee' }, FILTRES)).toStrictEqual({
      message: 'La géolocalisation n’est pas supportée par ce navigateur.'
    });
  });
});
