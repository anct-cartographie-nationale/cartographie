import { endOfDay, nextSaturday, nextSunday, startOfDay } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import type { Region } from '@/libraries/collectivites';
import { fuseauHoraireDuCodeInsee, regions } from '@/libraries/collectivites';
import type { Collectivite, FiltersSchema, LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import type { OpeningHoursCache } from './opening-hours-cache';

type Lieu = LieuxRouteResponse[number];
type LieuPredicate = (lieu: Lieu) => boolean;

const codeInseeOf = (lieu: Lieu): string | undefined => lieu.adresse?.code_insee;

const codeInseeStartsWith =
  (codes: string[]): LieuPredicate =>
  (lieu) =>
    codes.some((code) => codeInseeOf(lieu)?.startsWith(code) ?? false);

const regionToDeptCodes = (regionCodes: string[]): string[] =>
  regionCodes.flatMap((code) => (regions as Region[]).find((r) => r.code === code)?.departements ?? []);

const collectiviteCodes = (collectivite: Collectivite): string[] =>
  'departements' in collectivite ? collectivite.departements : [collectivite.code];

const TERRITOIRE_MATCHERS: Record<NonNullable<FiltersSchema['territoire_type']>, (codes: string[]) => LieuPredicate> = {
  communes: (codes) => (lieu) => codes.includes(codeInseeOf(lieu) ?? ''),
  departements: codeInseeStartsWith,
  regions: (codes) => codeInseeStartsWith(regionToDeptCodes(codes))
};

const containsAny = (accessor: (lieu: Lieu) => string[] | undefined, values: string[]): LieuPredicate | undefined =>
  values.length > 0 ? (lieu) => accessor(lieu)?.some((v) => values.includes(v)) ?? false : undefined;

type Horaires = {
  ohCache: OpeningHoursCache;
  maintenant: Date;
};

const fuseauHoraireDuLieu = (lieu: Lieu): string => fuseauHoraireDuCodeInsee(codeInseeOf(lieu));

const parFuseauHoraire = <T>(calcul: (fuseauHoraire: string) => T): ((lieu: Lieu) => T) => {
  const valeurs = new Map<string, T>();
  return (lieu) => {
    const fuseauHoraire = fuseauHoraireDuLieu(lieu);
    const valeur = valeurs.get(fuseauHoraire) ?? calcul(fuseauHoraire);
    valeurs.set(fuseauHoraire, valeur);
    return valeur;
  };
};

const journee = (jour: Date): [Date, Date] => [startOfDay(jour), endOfDay(jour)];

const weekEndQuiVient =
  (maintenant: Date) =>
  (fuseauHoraire: string): [Date, Date][] => {
    const heureDuLieu = toZonedTime(maintenant, fuseauHoraire);
    return [journee(nextSaturday(heureDuLieu)), journee(nextSunday(heureDuLieu))];
  };

const isOpenAt = (instant: Date, ohCache: OpeningHoursCache): LieuPredicate => {
  const heureDuLieu = parFuseauHoraire((fuseauHoraire) => toZonedTime(instant, fuseauHoraire));
  return (lieu) => {
    try {
      return ohCache.get(lieu.id)?.getState(heureDuLieu(lieu)) ?? false;
    } catch {
      return false;
    }
  };
};

const isOpenOnWeekend = (maintenant: Date, ohCache: OpeningHoursCache): LieuPredicate => {
  const weekEndDuLieu = parFuseauHoraire(weekEndQuiVient(maintenant));
  return (lieu) => {
    const oh = ohCache.get(lieu.id);
    return oh != null && weekEndDuLieu(lieu).some(([debut, fin]) => oh.getOpenIntervals(debut, fin).length > 0);
  };
};

const toFastPredicates = (filters: FiltersSchema, collectivite?: Collectivite): LieuPredicate[] =>
  [
    collectivite == null ? undefined : codeInseeStartsWith(collectiviteCodes(collectivite)),
    filters.territoire_type && filters.territoires.length > 0
      ? TERRITOIRE_MATCHERS[filters.territoire_type](filters.territoires)
      : undefined,
    containsAny((l) => l.services, filters.services),
    containsAny((l) => l.publics_specifiquement_adresses, filters.publics_specifiquement_adresses),
    containsAny((l) => l.prise_en_charge_specifique, filters.prise_en_charge_specifique),
    containsAny((l) => l.frais_a_charge, filters.frais_a_charge),
    containsAny((l) => l.dispositif_programmes_nationaux, filters.dispositif_programmes_nationaux),
    containsAny((l) => l.autres_formations_labels, filters.autres_formations_labels),
    filters.prise_rdv.length > 0 ? (lieu: Lieu) => lieu.prise_rdv != null : undefined,
    filters.source == null ? undefined : (lieu: Lieu) => lieu.source === filters.source
  ].filter((p): p is LieuPredicate => p != null);

const toOHPredicates = (filters: FiltersSchema, horaires?: Horaires): LieuPredicate[] =>
  [
    filters.ouvert_actuellement != null && horaires != null
      ? isOpenAt(new Date(filters.ouvert_actuellement), horaires.ohCache)
      : undefined,
    filters.ouvert_le_week_end === true && horaires != null ? isOpenOnWeekend(horaires.maintenant, horaires.ohCache) : undefined
  ].filter((p): p is LieuPredicate => p != null);

export const filterLieux = (
  lieux: LieuxRouteResponse,
  filters: FiltersSchema,
  collectivite?: Collectivite,
  horaires?: Horaires
): LieuxRouteResponse => {
  const fastPredicates = toFastPredicates(filters, collectivite);
  const ohPredicates = toOHPredicates(filters, horaires);

  const afterFast = fastPredicates.length > 0 ? lieux.filter((lieu) => fastPredicates.every((p) => p(lieu))) : lieux;

  return ohPredicates.length > 0 ? afterFast.filter((lieu) => ohPredicates.every((p) => p(lieu))) : afterFast;
};
