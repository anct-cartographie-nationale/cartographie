'use client';

import { useSyncExternalStore } from 'react';

const sansAbonnement = () => () => undefined;

const absentDuServeur = () => undefined;

export const useClientSnapshot = <T>(lire: () => T): T | undefined =>
  useSyncExternalStore<T | undefined>(sansAbonnement, lire, absentDuServeur);
