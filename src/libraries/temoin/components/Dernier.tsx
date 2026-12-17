import type { ReactNode } from 'react';
import { Subscribe } from '@/libraries/reactivity/components';
import type { Temoin } from '../temoin';

export const Dernier = <TRecu,>({ de, libelle }: { de: Temoin<TRecu>; libelle: string }): ReactNode => (
  <Subscribe to$={de.dernier$} fallback={<output aria-label={libelle} className='block text-xs wrap-anywhere' />}>
    {(dernier) => (
      <output aria-label={libelle} className='block text-xs wrap-anywhere'>
        {String(dernier)}
      </output>
    )}
  </Subscribe>
);
