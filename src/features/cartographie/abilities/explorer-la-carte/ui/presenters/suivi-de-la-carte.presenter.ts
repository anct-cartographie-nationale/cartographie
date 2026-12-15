import { autourHref, autourNavigation } from '@/libraries/inclusion-numerique-api/filters/autour';

type Centre = { lat: number; lng: number };

type ListeAutourDuCentre = { navigation: 'push' | 'replace'; chemin: string };

export const listeAutourDuCentre = (pathname: string, searchParams: URLSearchParams, centre: Centre): ListeAutourDuCentre => ({
  navigation: autourNavigation(pathname, searchParams),
  chemin: autourHref(centre, searchParams)
});
