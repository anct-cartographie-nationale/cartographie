'use client';

import { useEffect, useState } from 'react';
import { appliquerLeThemeDuFond, type CoucheDuFond, couleursDuFond } from '@/libraries/map';

type Carte = Parameters<typeof appliquerLeThemeDuFond>[0];

export const useThemeDuFond = (couches: readonly CoucheDuFond[], sombre: boolean) => {
  const [carte, setCarte] = useState<Carte | null>(null);

  useEffect(() => {
    if (!carte) {
      return;
    }

    const couleurs = couleursDuFond(couches, sombre);
    const appliquer = () => {
      appliquerLeThemeDuFond(carte, couleurs);
    };

    appliquer();
    const abonnement = carte.on('styledata', appliquer);

    return () => abonnement.unsubscribe();
  }, [carte, couches, sombre]);

  return setCarte;
};
