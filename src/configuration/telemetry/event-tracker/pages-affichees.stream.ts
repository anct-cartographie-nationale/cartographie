import { matomoBrowserPageView } from '@arckit/telemetry/event-tracker';
import { filter, map, merge, Observable, Subject, type Subscription, timer } from 'rxjs';
import { pagesVues } from './pages-vues.stream';

const ATTENTE_MAXIMALE_DU_TITRE_EN_MS = 3000;

const adresses$ = new Subject<string>();

const trackPageView = matomoBrowserPageView();

const titres$ = new Observable<string>((observateur) => {
  const lireLeTitre = () => observateur.next(document.title);
  const changements = new MutationObserver(lireLeTitre);
  changements.observe(document.head, { childList: true, subtree: true, characterData: true });
  lireLeTitre();
  return () => changements.disconnect();
});

const titreAffiche = (): Observable<string> =>
  merge(titres$.pipe(filter(Boolean)), timer(ATTENTE_MAXIMALE_DU_TITRE_EN_MS).pipe(map(() => document.title)));

export const suivreLesPagesVues = (): Subscription => adresses$.pipe(pagesVues(titreAffiche)).subscribe(trackPageView);

export const signalerLAdresse = (adresse: string): void => adresses$.next(adresse);

export const signalerLAdresseAffichee = (): void => signalerLAdresse(`${window.location.pathname}${window.location.search}`);
