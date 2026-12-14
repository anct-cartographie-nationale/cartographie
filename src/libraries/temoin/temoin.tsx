import type { ReactNode } from 'react';
import { type Observable, ReplaySubject, scan, startWith } from 'rxjs';
import { Subscribe } from '@/libraries/reactivity';

export type Temoin<TRecu> = {
  recevoir: (recu: TRecu) => void;
  recus$: Observable<readonly TRecu[]>;
};

const accumuler = <TRecu,>(precedents: readonly TRecu[], recu: TRecu): readonly TRecu[] => [...precedents, recu];

export const temoin = <TRecu,>(): Temoin<TRecu> => {
  const arrivees = new ReplaySubject<TRecu>();

  return {
    recevoir: (recu: TRecu) => arrivees.next(recu),
    recus$: arrivees.pipe(scan(accumuler<TRecu>, []), startWith([]))
  };
};

export const actionTemoin = <TSaisie, TReponse>(
  reponse: TReponse
): Temoin<TSaisie> & { action: (saisie: TSaisie) => Promise<TReponse> } => {
  const { recevoir, recus$ } = temoin<TSaisie>();

  return {
    recevoir,
    recus$,
    action: async (saisie: TSaisie) => {
      recevoir(saisie);
      return reponse;
    }
  };
};

export const Recus = <TRecu,>({ de, libelle }: { de: Temoin<TRecu>; libelle: string }): ReactNode => (
  <Subscribe to$={de.recus$}>
    {(recus) => (
      <output aria-label={libelle} className='block text-xs'>
        {JSON.stringify(recus)}
      </output>
    )}
  </Subscribe>
);

export const recus = (ecran: { getByLabelText: (libelle: string) => HTMLElement }, libelle: string): unknown =>
  JSON.parse(ecran.getByLabelText(libelle).textContent ?? '[]');
