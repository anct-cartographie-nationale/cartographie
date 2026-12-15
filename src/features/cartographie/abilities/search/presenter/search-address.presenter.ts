import { collectivitesFromInsee } from '@/libraries/collectivites';
import { AUTOUR_PATH, withoutAutourParams } from '@/libraries/inclusion-numerique-api/filters/autour';
import { hrefWithSearchParams } from '@/libraries/nextjs';

type NatureDeLAdresse = 'lieu' | 'commune' | 'adresse';

const natureHorsLieu = (citycode: string): NatureDeLAdresse => (citycode ? 'commune' : 'adresse');

export const natureDeLAdresse = ({ lieuId, citycode }: { lieuId?: string; citycode: string }): NatureDeLAdresse =>
  lieuId ? 'lieu' : natureHorsLieu(citycode);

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
