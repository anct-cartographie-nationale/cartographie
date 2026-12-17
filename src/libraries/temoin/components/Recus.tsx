import type { ReactNode } from 'react';
import { Subscribe } from '@/libraries/reactivity/components';
import type { Temoin } from '../temoin';

export const Recus = <TRecu,>({ de, libelle }: { de: Temoin<TRecu>; libelle: string }): ReactNode => (
  <Subscribe to$={de.recus$}>
    {(recus) => (
      <output aria-label={libelle} className='block text-xs wrap-anywhere'>
        {JSON.stringify(recus)}
      </output>
    )}
  </Subscribe>
);
