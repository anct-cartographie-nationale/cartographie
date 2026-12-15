import { concat, from, type Observable, ReplaySubject, scan, startWith } from 'rxjs';

export type Temoin<TRecu> = {
  recevoir: (recu: TRecu) => void;
  recus$: Observable<readonly TRecu[]>;
  dernier$: Observable<TRecu>;
};

const accumuler = <TRecu>(precedents: readonly TRecu[], recu: TRecu): readonly TRecu[] => [...precedents, recu];

export const temoin = <TRecu>(...initiaux: TRecu[]): Temoin<TRecu> => {
  const arrivees = new ReplaySubject<TRecu>();
  const dernier$ = concat(from(initiaux), arrivees);

  return {
    recevoir: (recu: TRecu) => arrivees.next(recu),
    recus$: dernier$.pipe(scan(accumuler<TRecu>, []), startWith([])),
    dernier$
  };
};

export const actionTemoin = <TSaisie, TReponse>(
  reponse: TReponse
): Temoin<TSaisie> & { action: (saisie: TSaisie) => Promise<TReponse> } => {
  const { recevoir, recus$, dernier$ } = temoin<TSaisie>();

  return {
    recevoir,
    recus$,
    dernier$,
    action: (saisie: TSaisie) => {
      recevoir(saisie);
      return Promise.resolve(reponse);
    }
  };
};

export const recus = (ecran: { getByLabelText: (libelle: string) => HTMLElement }, libelle: string): unknown =>
  JSON.parse(ecran.getByLabelText(libelle).textContent ?? '[]');
