'use client';

import { userMapCentre$ } from '@/libraries/map';
import { usePathname, useRouter, useSearchParams } from '@/libraries/nextjs/shim';
import { useTap } from '@/libraries/reactivity';
import { listeAutourDuCentre } from '../presenters/suivi-de-la-carte.presenter';

export const useAutourFromMapMoves = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useTap(userMapCentre$, (centre) => {
    const { navigation, chemin } = listeAutourDuCentre(pathname, new URLSearchParams(searchParams), centre);
    router[navigation](chemin, { scroll: false });
  });
};
