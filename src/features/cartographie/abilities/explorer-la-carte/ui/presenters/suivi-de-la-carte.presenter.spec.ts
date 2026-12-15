import { describe, expect, it } from 'vitest';
import { listeAutourDuCentre } from './suivi-de-la-carte.presenter';

const BOURGES = { lat: 47.081, lng: 2.398 };

describe('listeAutourDuCentre', () => {
  it('should open the list around the new centre from another page', () => {
    expect(listeAutourDuCentre('/', new URLSearchParams('services=Aide&page=2'), BOURGES)).toStrictEqual({
      navigation: 'push',
      chemin: '/autour?services=Aide&lat=47.081&lng=2.398'
    });
  });

  it('should replace the list around the previous centre', () => {
    expect(listeAutourDuCentre('/autour', new URLSearchParams('lat=45.7&lng=4.8'), BOURGES)).toStrictEqual({
      navigation: 'replace',
      chemin: '/autour?lat=47.081&lng=2.398'
    });
  });
});
