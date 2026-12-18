import { type Effect, retry, succeed, tryPromise } from 'effect/Effect';
import type { FeatureCollection, Point } from 'geojson';
import {
  administrativeUnitSearchParams,
  type CommuneProperties,
  type EpciProperties,
  featureToCommune,
  featureToEpci,
  type GeocodedCommune,
  type GeocodedEpci,
  isPostcode,
  type MunicipalityProperties,
  municipalitySearchParams,
  municipalityToCommune
} from './administrative-unit';
import { isGeocodableQuery } from './geocodable-query';
import { fetchGeocodage } from './geocodage';

export const searchCommunes = (input: string): Effect<GeocodedCommune[], Error> =>
  isGeocodableQuery(input)
    ? tryPromise({
        try: async () =>
          isPostcode(input)
            ? (
                await fetchGeocodage<FeatureCollection<Point, MunicipalityProperties>>(municipalitySearchParams(input))
              ).features.map(municipalityToCommune)
            : (
                await fetchGeocodage<FeatureCollection<Point, CommuneProperties>>(
                  administrativeUnitSearchParams('commune', input)
                )
              ).features.map(featureToCommune),
        catch: (err) => new Error(`Géoplateforme commune search failed: ${err}`)
      }).pipe(retry({ times: 1 }))
    : succeed([]);

export const searchEpcis = (input: string): Effect<GeocodedEpci[], Error> =>
  isGeocodableQuery(input)
    ? tryPromise({
        try: async () =>
          (
            await fetchGeocodage<FeatureCollection<Point, EpciProperties>>(administrativeUnitSearchParams('epci', input))
          ).features.map(featureToEpci),
        catch: (err) => new Error(`Géoplateforme EPCI search failed: ${err}`)
      }).pipe(retry({ times: 1 }))
    : succeed([]);
