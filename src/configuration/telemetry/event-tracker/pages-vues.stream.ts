import { filter, map, type Observable, pairwise, startWith, switchScan, take } from 'rxjs';
import { AUTOUR_PATH, isMapCentreAutour, withoutAutourParams } from '@/libraries/inclusion-numerique-api/filters/autour';

const ORIGINE = 'https://site.invalid';

const PAGE = 'page';

const PREMIERE_PAGE = '1';

const filtresDe = ({ searchParams }: URL): string =>
  [...withoutAutourParams(searchParams)]
    .filter(([parametre]) => parametre !== PAGE)
    .map(([parametre, valeur]) => `${parametre}=${valeur}`)
    .toSorted()
    .join('&');

const suitLeCentreDeLaCarte = ({ pathname, searchParams }: URL): boolean =>
  pathname.endsWith(AUTOUR_PATH) &&
  (searchParams.get(PAGE) ?? PREMIERE_PAGE) === PREMIERE_PAGE &&
  isMapCentreAutour({
    adresse: searchParams.get('adresse') ?? undefined,
    geolocalise: searchParams.has('geolocalise') ? '1' : undefined
  });

export const estUnDeplacementDeLaCarte = (precedente: string, suivante: string): boolean => {
  const arrivee = new URL(suivante, ORIGINE);
  return suitLeCentreDeLaCarte(arrivee) && filtresDe(new URL(precedente, ORIGINE)) === filtresDe(arrivee);
};

export const pagesVues =
  <Titre>(titreAffiche: (titreDeLaPagePrecedente: Titre | undefined) => Observable<Titre>) =>
  (adresses$: Observable<string>): Observable<string> =>
    adresses$.pipe(
      startWith(undefined),
      pairwise(),
      filter(([precedente, suivante]) => precedente === undefined || !estUnDeplacementDeLaCarte(precedente, suivante ?? '')),
      map(([, suivante]) => suivante ?? ''),
      switchScan(
        (pagePrecedente: { adresse: string; titre?: Titre }, adresse) =>
          titreAffiche(pagePrecedente.titre).pipe(
            take(1),
            map((titre) => ({ adresse, titre }))
          ),
        { adresse: '' }
      ),
      map(({ adresse }) => adresse)
    );
