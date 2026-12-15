import { collectivitesFromInsee } from '@/libraries/collectivites';
import { AUTOUR_PATH, autourHref, autourKey, withoutAutourParams } from '@/libraries/inclusion-numerique-api/filters/autour';
import { hrefWithSearchParams } from '@/libraries/nextjs';

type NatureDeLAdresse = 'lieu' | 'commune' | 'adresse';

const natureHorsLieu = (citycode: string): NatureDeLAdresse => (citycode ? 'commune' : 'adresse');

export const natureDeLAdresse = ({ lieuId, citycode }: { lieuId?: string; citycode: string }): NatureDeLAdresse =>
  lieuId ? 'lieu' : natureHorsLieu(citycode);

type AdresseChoisie = { lieuId?: string; label: string; citycode: string; x?: number; y?: number };

type Destination = {
  chemin: string;
  recentrage?: { commune: string; centre: [number, number] };
  focus?: string;
};

export const destinationDeLAdresse = (
  { lieuId, x: lat, y: lng, label, citycode }: AdresseChoisie,
  searchParams: URLSearchParams
): Destination | undefined => {
  if (lieuId) {
    return { chemin: `/lieux/${lieuId}`, ...(lat && lng ? { recentrage: { commune: citycode, centre: [lng, lat] } } : {}) };
  }

  return lat && lng
    ? { chemin: autourHref({ lat, lng, adresse: label, commune: citycode }, searchParams), focus: autourKey({ lat, lng }) }
    : undefined;
};

const cheminDuTerritoire = (commune: string | undefined): string => {
  const collectivites = commune ? collectivitesFromInsee(commune) : undefined;
  return collectivites ? `/${collectivites.region.slug}/${collectivites.departement.slug}` : '/';
};

export const hrefApresEffacement = (
  pathname: string,
  commune: string | undefined,
  searchParams: URLSearchParams
): string | undefined =>
  pathname === AUTOUR_PATH
    ? hrefWithSearchParams(cheminDuTerritoire(commune))(withoutAutourParams(searchParams), ['page'])
    : undefined;
