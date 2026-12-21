import { matomoBrowserPageView } from '@arckit/telemetry/event-tracker';
import { debounceTime, distinctUntilKeyChanged, filter, map, merge, Observable, Subject, type Subscription, timer } from 'rxjs';
import { pagesVues } from './pages-vues.stream';

const ATTENTE_D_UN_TITRE_INCHANGE_EN_MS = 500;

const ATTENTE_MAXIMALE_DU_TITRE_EN_MS = 3000;

type Titres = { affiche: string; presents: string[] };

const adresses$ = new Subject<string>();

const trackPageView = matomoBrowserPageView();

const lireLesTitres = (): Titres => ({
  affiche: document.title,
  presents: Array.from(document.head.querySelectorAll('title'), ({ textContent }) => textContent)
});

const titres$ = new Observable<Titres>((observateur) => {
  const lireLeTitre = () => observateur.next(lireLesTitres());
  const changements = new MutationObserver(lireLeTitre);
  changements.observe(document.head, { childList: true, subtree: true, characterData: true });
  lireLeTitre();
  return () => changements.disconnect();
});

const titresAffiches$ = titres$.pipe(filter(({ affiche }) => affiche !== ''));

const titreAffiche = (titresDeLaPagePrecedente: Titres | undefined): Observable<Titres> =>
  merge(
    titresAffiches$.pipe(filter(({ affiche }) => !(titresDeLaPagePrecedente?.presents ?? []).includes(affiche))),
    titresAffiches$.pipe(distinctUntilKeyChanged('affiche'), debounceTime(ATTENTE_D_UN_TITRE_INCHANGE_EN_MS)),
    timer(ATTENTE_MAXIMALE_DU_TITRE_EN_MS).pipe(map(lireLesTitres))
  );

export const suivreLesPagesVues = (): Subscription => adresses$.pipe(pagesVues(titreAffiche)).subscribe(trackPageView);

export const signalerLAdresse = (adresse: string): void => adresses$.next(adresse);

export const signalerLAdresseAffichee = (): void => signalerLAdresse(`${window.location.pathname}${window.location.search}`);
