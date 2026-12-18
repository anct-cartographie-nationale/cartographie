'use client';

import { type ReactNode, useMemo, useState } from 'react';
import { NEVER } from 'rxjs';
import { premiereApparition } from '../apparition';
import { visibilite$ } from '../visibilite';
import { Subscribe } from './Subscribe';

export const QuandVisible = ({
  className,
  enAttente,
  children
}: {
  className?: string;
  enAttente: ReactNode;
  children: ReactNode;
}) => {
  const [zone, setZone] = useState<HTMLDivElement | null>(null);
  const apparition$ = useMemo(() => (zone == null ? NEVER : premiereApparition(visibilite$(zone))), [zone]);

  return (
    <div ref={setZone} className={className}>
      <Subscribe to$={apparition$} fallback={enAttente}>
        {() => children}
      </Subscribe>
    </div>
  );
};
