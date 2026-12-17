'use client';

import { Suspense, useEffect } from 'react';
import { usePathname, useSearchParams } from '@/libraries/nextjs/shim';
import { signalerLAdresseAffichee } from './pages-affichees.stream';

const PageAffichee = (): null => {
  useEffect(signalerLAdresseAffichee, []);

  return null;
};

const PagesSuccessives = () => <PageAffichee key={`${usePathname()}?${useSearchParams()}`} />;

export const EventTracker = () => (
  <Suspense fallback={null}>
    <PagesSuccessives />
  </Suspense>
);
