'use client';

import { estDansLaVue, vue$ } from '@/libraries/map';
import { useSubscribe } from '@/libraries/reactivity';

type Localisation = Parameters<ReturnType<typeof estDansLaVue>>[0];

export const useTabulationDesMarqueurs = () => {
  const [vue] = useSubscribe(vue$);

  return (localisation: Localisation): 0 | -1 => (vue !== undefined && estDansLaVue(vue)(localisation) ? 0 : -1);
};
