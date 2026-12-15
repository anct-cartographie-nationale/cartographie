import type { GeocodedCommune, GeocodedEpci } from '@/libraries/geoplateforme';
import type { Commune, Epci } from '../../domain/territoire';

const toCommune = ({ code, nom, codeDepartement, latitude, longitude }: GeocodedCommune): Commune => ({
  code,
  nom,
  codeDepartement,
  localisation: { latitude, longitude }
});

const toEpci = ({ id, nom, communes, latitude, longitude }: GeocodedEpci): Epci => ({
  code: id,
  nom,
  communes,
  localisation: { latitude, longitude }
});

const hasCode = ({ code }: Commune | Epci): boolean => code !== '';

const hasLocalisation = ({ localisation }: Commune | Epci): boolean =>
  localisation.latitude !== 0 && localisation.longitude !== 0;

const hasCommunes = ({ communes }: Epci): boolean => communes.length > 0;

export const toCommunes = (communes: GeocodedCommune[]): Commune[] =>
  communes.map(toCommune).filter(hasCode).filter(hasLocalisation);

export const toEpcis = (epcis: GeocodedEpci[]): Epci[] =>
  epcis.map(toEpci).filter(hasCode).filter(hasLocalisation).filter(hasCommunes);
