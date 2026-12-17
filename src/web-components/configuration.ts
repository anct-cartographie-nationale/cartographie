import type { TerritoireType } from '@/libraries/filtre-de-territoire';

export const ATTRIBUTS = {
  apiUrl: 'string',
  siteUrl: 'string',
  logoUrl: 'string',
  appName: 'string',
  helpUrl: 'string',
  helpLabel: 'string',
  latitude: 'number',
  longitude: 'number',
  zoom: 'number',
  territoireType: 'string',
  territoires: 'string',
  routeInitiale: 'string',
  matomoUrl: 'string',
  matomoSiteId: 'string'
} as const;

type TypeDeL<TNom> = TNom extends 'number' ? number : string;

export type Attributs = { [TAttribut in keyof typeof ATTRIBUTS]?: TypeDeL<(typeof ATTRIBUTS)[TAttribut]> | undefined };

const SITE_PAR_DEFAUT = 'https://cartographie.societenumerique.gouv.fr';

const TYPES_DE_TERRITOIRE: TerritoireType[] = ['regions', 'departements', 'communes'];

const codesDesTerritoires = (territoires: string | undefined): string[] | undefined =>
  territoires
    ?.split(',')
    .map((code) => code.trim())
    .filter(Boolean);

export const configurationDepuisAttributs = (attributs: Attributs) => ({
  apiUrl: attributs.apiUrl ?? '',
  siteUrl: attributs.siteUrl,
  navbar: {
    logoUrl: attributs.logoUrl,
    appName: attributs.appName,
    helpUrl: attributs.helpUrl,
    helpLabel: attributs.helpLabel,
    homeUrl: attributs.routeInitiale,
    integrationUrl: `${attributs.siteUrl ?? SITE_PAR_DEFAUT}/integrer`,
    enTeteDeLaPage: false
  },
  carte: { latitude: attributs.latitude, longitude: attributs.longitude, zoom: attributs.zoom },
  territoires: {
    type: TYPES_DE_TERRITOIRE.find((type) => type === attributs.territoireType),
    codes: codesDesTerritoires(attributs.territoires)
  },
  suiviDAudience: { url: attributs.matomoUrl, siteId: attributs.matomoSiteId },
  routeInitiale: attributs.routeInitiale ?? '/'
});
