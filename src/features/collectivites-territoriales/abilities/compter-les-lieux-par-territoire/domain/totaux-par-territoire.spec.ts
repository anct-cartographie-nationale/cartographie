import { describe, expect, it } from 'vitest';
import { totauxParTerritoire } from './totaux-par-territoire';

const LYON = '69123';
const VILLEURBANNE = '69266';
const BOURG_EN_BRESSE = '01053';
const MARSEILLE = '13055';

describe('totauxParTerritoire', () => {
  it('should count the lieux of a departement', () => {
    expect(totauxParTerritoire([LYON, VILLEURBANNE, MARSEILLE], {}).departements).toContainEqual(
      expect.objectContaining({ code: '69', slug: 'rhone', nombreLieux: 2 })
    );
  });

  it('should count zero for a departement without any lieu', () => {
    expect(totauxParTerritoire([LYON], {}).departements).toContainEqual(
      expect.objectContaining({ code: '75', slug: 'paris', nombreLieux: 0 })
    );
  });

  it('should add up the lieux of the departements of a region', () => {
    expect(totauxParTerritoire([LYON, VILLEURBANNE, BOURG_EN_BRESSE, MARSEILLE], {}).regions).toContainEqual(
      expect.objectContaining({ code: '84', slug: 'auvergne-rhone-alpes', nombreLieux: 3 })
    );
  });

  it('should only present the departements of the territoire', () => {
    expect(totauxParTerritoire([LYON], { territoire_type: 'departements', territoires: ['69'] }).departements).toStrictEqual([
      expect.objectContaining({ code: '69', nombreLieux: 1 })
    ]);
  });

  it('should only add up the departements of the territoire in its region', () => {
    expect(
      totauxParTerritoire([LYON, BOURG_EN_BRESSE], { territoire_type: 'departements', territoires: ['69'] }).regions
    ).toStrictEqual([expect.objectContaining({ code: '84', nombreLieux: 1 })]);
  });
});
