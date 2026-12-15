import { describe, expect, it } from 'vitest';
import {
  arrondiAuQuartDHeure,
  disponibiliteDuParametre,
  filtresInchanges,
  listeDuParametre,
  nombreDeFiltresChoisis,
  parametreDeLaListe,
  parametresDeDisponibilite,
  sourcesProposees
} from './filtres.presenter';

const AUCUNE_DISPONIBILITE = {
  fraisACharge: [],
  priseRdv: [],
  ouvertActuellement: [],
  ouvertLeWeekEnd: [],
  source: ''
};

const MAINTENANT = new Date('2026-12-14T10:37:12.345+01:00');

describe('filtres presenter', () => {
  describe('listeDuParametre', () => {
    it('should read the values separated by commas', () => {
      expect(listeDuParametre('Jeunes,Seniors')).toStrictEqual(['Jeunes', 'Seniors']);
    });

    it('should read no value from an empty parameter', () => {
      expect(listeDuParametre('')).toStrictEqual([]);
    });

    it('should ignore the empty values', () => {
      expect(listeDuParametre(',Jeunes,')).toStrictEqual(['Jeunes']);
    });
  });

  describe('parametreDeLaListe', () => {
    it('should join the values with commas', () => {
      expect(parametreDeLaListe(['Jeunes', 'Seniors'])).toBe('Jeunes,Seniors');
    });

    it('should ignore the empty values', () => {
      expect(parametreDeLaListe(['', 'Jeunes', ''])).toBe('Jeunes');
    });
  });

  describe('nombreDeFiltresChoisis', () => {
    it('should count the values of every list', () => {
      expect(nombreDeFiltresChoisis({ publics: ['Jeunes', 'Seniors'], priseEnCharge: ['Surdité'] })).toBe(3);
    });

    it('should count a chosen source as one value', () => {
      expect(nombreDeFiltresChoisis({ ...AUCUNE_DISPONIBILITE, source: 'France services' })).toBe(1);
    });

    it('should not count an empty source', () => {
      expect(nombreDeFiltresChoisis(AUCUNE_DISPONIBILITE)).toBe(0);
    });
  });

  describe('filtresInchanges', () => {
    it('should be unchanged with the same values', () => {
      expect(filtresInchanges({ services: ['Jeunes'], source: 'Coop' }, { services: ['Jeunes'], source: 'Coop' })).toBe(true);
    });

    it('should be changed with one more value', () => {
      expect(filtresInchanges({ services: ['Jeunes'] }, { services: ['Jeunes', 'Seniors'] })).toBe(false);
    });

    it('should be changed with the same values in another order', () => {
      expect(filtresInchanges({ services: ['Jeunes', 'Seniors'] }, { services: ['Seniors', 'Jeunes'] })).toBe(false);
    });

    it('should be changed with another source', () => {
      expect(filtresInchanges({ services: [], source: 'Coop' }, { services: [], source: '' })).toBe(false);
    });
  });

  describe('arrondiAuQuartDHeure', () => {
    it('should round down to the quarter of an hour', () => {
      expect(arrondiAuQuartDHeure(MAINTENANT)).toBe('2026-12-14T09:30:00.000Z');
    });

    it('should keep an exact quarter of an hour', () => {
      expect(arrondiAuQuartDHeure(new Date('2026-12-14T09:45:00.000Z'))).toBe('2026-12-14T09:45:00.000Z');
    });
  });

  describe('disponibiliteDuParametre', () => {
    it('should read the availability filters of the address', () => {
      expect(
        disponibiliteDuParametre({
          fraisACharge: 'Gratuit',
          priseRdv: '',
          ouvertActuellement: '2026-12-14T09:30:00.000Z',
          ouvertLeWeekEnd: '',
          source: 'France services'
        })
      ).toStrictEqual({
        fraisACharge: ['Gratuit'],
        priseRdv: [],
        ouvertActuellement: ['true'],
        ouvertLeWeekEnd: [],
        source: 'France services'
      });
    });

    it('should check the weekend opening and the online appointment', () => {
      expect(
        disponibiliteDuParametre({
          fraisACharge: '',
          priseRdv: 'Prise de RDV en ligne',
          ouvertActuellement: '',
          ouvertLeWeekEnd: 'true',
          source: ''
        })
      ).toStrictEqual({
        fraisACharge: [],
        priseRdv: ['Prise de RDV en ligne'],
        ouvertActuellement: [],
        ouvertLeWeekEnd: ['true'],
        source: ''
      });
    });
  });

  describe('parametresDeDisponibilite', () => {
    it('should write the open now filter at the quarter of an hour of the request', () => {
      expect(
        parametresDeDisponibilite(
          {
            fraisACharge: ['Gratuit'],
            priseRdv: [],
            ouvertActuellement: ['true'],
            ouvertLeWeekEnd: [],
            source: 'France services'
          },
          MAINTENANT
        )
      ).toStrictEqual({
        fraisACharge: 'Gratuit',
        priseRdv: '',
        ouvertActuellement: '2026-12-14T09:30:00.000Z',
        ouvertLeWeekEnd: '',
        source: 'France services'
      });
    });

    it('should write the weekend opening and the online appointment', () => {
      expect(
        parametresDeDisponibilite(
          { ...AUCUNE_DISPONIBILITE, priseRdv: ['Prise de RDV en ligne'], ouvertLeWeekEnd: ['true'] },
          MAINTENANT
        )
      ).toStrictEqual({
        fraisACharge: '',
        priseRdv: 'Prise de RDV en ligne',
        ouvertActuellement: '',
        ouvertLeWeekEnd: 'true',
        source: ''
      });
    });
  });

  describe('sourcesProposees', () => {
    it('should propose the known sources without a chosen source', () => {
      expect(sourcesProposees(['Coop', 'Dora'], '')).toStrictEqual(['Coop', 'Dora']);
    });

    it('should not repeat a chosen known source', () => {
      expect(sourcesProposees(['Coop', 'Dora'], 'Dora')).toStrictEqual(['Coop', 'Dora']);
    });

    it('should propose first a chosen source missing from the known ones', () => {
      expect(sourcesProposees(['Coop', 'Dora'], 'Hinaura')).toStrictEqual(['Hinaura', 'Coop', 'Dora']);
    });
  });
});
