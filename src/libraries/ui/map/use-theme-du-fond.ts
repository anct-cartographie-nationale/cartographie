'use client';

import { useEffect, useState } from 'react';
import { appliquerLeThemeDuFond, type CoucheDuFond, couleursDuFond } from '@/libraries/map';

type Carte = Parameters<typeof appliquerLeThemeDuFond>[0];

export const useThemeDuFond = (couches: readonly CoucheDuFond[], sombre: boolean) => {
  const [carte, setCarte] = useState<Carte | null>(null);

  useEffect(() => {
    if (carte) {
      appliquerLeThemeDuFond(carte, couleursDuFond(couches, sombre));
    }
  }, [carte, couches, sombre]);

  return setCarte;
};
