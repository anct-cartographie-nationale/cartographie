import { describe, expect, it } from 'vitest';
import { filtersSchema } from './filters.schema';

const noFilter = {
  services: [],
  publics_specifiquement_adresses: [],
  prise_en_charge_specifique: [],
  frais_a_charge: [],
  prise_rdv: [],
  dispositif_programmes_nationaux: [],
  autres_formations_labels: [],
  territoires: []
};

describe('filtersSchema', () => {
  it('should give empty filters without any search param', () => {
    expect(filtersSchema.parse({})).toStrictEqual(noFilter);
  });

  it('should split comma separated known values', () => {
    expect(
      filtersSchema.parse({ services: 'Aide aux démarches administratives, Loisirs et créations numériques,' })
    ).toStrictEqual({
      ...noFilter,
      services: ['Aide aux démarches administratives', 'Loisirs et créations numériques']
    });
  });

  it('should drop the whole list when one value is unknown', () => {
    expect(filtersSchema.parse({ frais_a_charge: 'Gratuit,Payant' }).frais_a_charge).toStrictEqual([]);
  });

  it('should split comma separated territoires', () => {
    expect(filtersSchema.parse({ territoire_type: 'communes', territoires: '29019, 29103' })).toStrictEqual({
      ...noFilter,
      territoire_type: 'communes',
      territoires: ['29019', '29103']
    });
  });

  it('should drop an unknown territoire type', () => {
    expect(filtersSchema.parse({ territoire_type: 'cantons' }).territoire_type).toBeUndefined();
  });

  it('should read an opening date with its offset', () => {
    expect(filtersSchema.parse({ ouvert_actuellement: '2024-01-03T10:00:00+01:00' }).ouvert_actuellement).toBe(
      '2024-01-03T10:00:00+01:00'
    );
  });

  it('should drop an invalid opening date', () => {
    expect(filtersSchema.parse({ ouvert_actuellement: 'maintenant' }).ouvert_actuellement).toBeUndefined();
  });

  it('should read the weekend opening flag', () => {
    expect(filtersSchema.parse({ ouvert_le_week_end: 'true' }).ouvert_le_week_end).toBe(true);
  });

  it('should drop an invalid weekend opening flag', () => {
    expect(filtersSchema.parse({ ouvert_le_week_end: 'oui' }).ouvert_le_week_end).toBeUndefined();
  });

  it('should trim the source', () => {
    expect(filtersSchema.parse({ source: ' Coop ' }).source).toBe('Coop');
  });

  it('should keep a source of 200 characters', () => {
    expect(filtersSchema.parse({ source: 'a'.repeat(200) }).source).toBe('a'.repeat(200));
  });

  it('should drop a source of 201 characters', () => {
    expect(filtersSchema.parse({ source: 'a'.repeat(201) }).source).toBeUndefined();
  });

  it('should drop a blank source', () => {
    expect(filtersSchema.parse({ source: '   ' }).source).toBeUndefined();
  });
});
