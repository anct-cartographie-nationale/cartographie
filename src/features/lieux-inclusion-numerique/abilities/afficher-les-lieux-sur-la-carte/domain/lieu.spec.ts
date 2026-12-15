import { describe, expect, it } from 'vitest';
import { isCluster, isLieu, type PointDuLieu, type Regroupement, toPointFeature } from './lieu';

const mediatheque: PointDuLieu = {
  type: 'Feature',
  properties: { id: 'mediatheque', nom: 'Médiathèque de Bourges', latitude: 47.081, longitude: 2.398 },
  geometry: { type: 'Point', coordinates: [2.398, 47.081] }
};

const regroupement: Regroupement = {
  type: 'Feature',
  properties: { cluster_id: 12, point_count: 3 },
  geometry: { type: 'Point', coordinates: [2.398, 47.081] }
};

describe('lieu de la carte', () => {
  it('should place a lieu at its longitude then its latitude', () => {
    expect(
      toPointFeature({ id: 'mediatheque', nom: 'Médiathèque de Bourges', latitude: 47.081, longitude: 2.398 })
    ).toStrictEqual(mediatheque);
  });

  it('should recognize a cluster', () => {
    expect(isCluster(regroupement)).toBe(true);
  });

  it('should not take a lieu for a cluster', () => {
    expect(isCluster(mediatheque)).toBe(false);
  });

  it('should recognize a lieu', () => {
    expect(isLieu(mediatheque)).toBe(true);
  });

  it('should not take a cluster for a lieu', () => {
    expect(isLieu(regroupement)).toBe(false);
  });
});
