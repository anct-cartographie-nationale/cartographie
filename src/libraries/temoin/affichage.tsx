import type { ReactNode } from 'react';
import { Subscribe } from '@/libraries/reactivity';
import type { Temoin } from './temoin';

export const Recus = <TRecu,>({ de, libelle }: { de: Temoin<TRecu>; libelle: string }): ReactNode => (
  <Subscribe to$={de.recus$}>
    {(recus) => (
      <output aria-label={libelle} className='block text-xs'>
        {JSON.stringify(recus)}
      </output>
    )}
  </Subscribe>
);

export const Dernier = <TRecu,>({ de, libelle }: { de: Temoin<TRecu>; libelle: string }): ReactNode => (
  <Subscribe to$={de.dernier$} fallback={<output aria-label={libelle} className='block text-xs' />}>
    {(dernier) => (
      <output aria-label={libelle} className='block text-xs'>
        {String(dernier)}
      </output>
    )}
  </Subscribe>
);
