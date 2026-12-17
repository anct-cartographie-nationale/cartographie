import type { ReactNode } from 'react';

export type Enveloppe = (dessin: ReactNode) => ReactNode;

export const sansEnveloppe: Enveloppe = (dessin) => dessin;
