'use client';

import { useEffect } from 'react';

const exclureLAnnonceurDeLaTraduction = () => document.querySelector('next-route-announcer')?.setAttribute('translate', 'no');

export const AnnonceurNonTraduit = () => {
  useEffect(() => {
    exclureLAnnonceurDeLaTraduction();
    const ajouts = new MutationObserver(exclureLAnnonceurDeLaTraduction);
    ajouts.observe(document.body, { childList: true });
    return () => ajouts.disconnect();
  }, []);

  return null;
};
