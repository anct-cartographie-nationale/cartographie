'use client';

import { type RefObject, useEffect, useRef } from 'react';

export type Soumission = RefObject<(() => unknown) | undefined>;

export const useSoumissionALaFermeture = (): { soumission: Soumission; soumettre: () => void } => {
  const soumission: Soumission = useRef(undefined);

  return { soumission, soumettre: () => soumission.current?.() };
};

export const useSoumettreALaFermeture = (soumission: Soumission, soumettre: () => unknown): void => {
  useEffect(() => {
    soumission.current = soumettre;
    return () => {
      soumission.current = undefined;
    };
  });
};
