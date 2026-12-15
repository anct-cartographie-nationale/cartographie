import { describe, expect, it } from 'vitest';
import { clusterContainingLieu, type LieuxDUnRegroupement } from './cluster-containing-lieu';
import { type PointDuLieu, type Regroupement, toPointFeature } from './lieu';

const enBretagne = (id: string): PointDuLieu => toPointFeature({ id, nom: id, latitude: 48.4508, longitude: -4.2576 });

const regroupement = (clusterId: number): Regroupement => ({
  type: 'Feature',
  properties: { cluster_id: clusterId, point_count: 2 },
  geometry: { type: 'Point', coordinates: [-4.2576, 48.4508] }
});

const lieuxParRegroupement = new Map([
  [1, [enBretagne('a'), enBretagne('b')]],
  [2, [enBretagne('c'), enBretagne('d')]]
]);

const regroupements: LieuxDUnRegroupement = {
  getLeaves: (clusterId, limit) => (lieuxParRegroupement.get(clusterId) ?? []).slice(0, limit ?? 1)
};

const elements = [enBretagne('seul'), regroupement(1), regroupement(2)];

describe('clusterContainingLieu', () => {
  it('should find the cluster containing the lieu', () => {
    expect(clusterContainingLieu(regroupements, elements, 'a')).toBe(1);
  });

  it('should search every lieu of every cluster', () => {
    expect(clusterContainingLieu(regroupements, elements, 'd')).toBe(2);
  });

  it('should find nothing for a lieu displayed on its own', () => {
    expect(clusterContainingLieu(regroupements, elements, 'seul')).toBeUndefined();
  });

  it('should find nothing for a lieu out of the displayed elements', () => {
    expect(clusterContainingLieu(regroupements, elements, 'inconnu')).toBeUndefined();
  });
});
