'use client';

import { initMatomoBrowser } from '@arckit/telemetry/event-tracker';
import { useLocation } from '@tanstack/react-router';
import { useEffect } from 'react';
import { inject } from '@/libraries/injection';
import { EVENT_TRACKER_CONFIG } from './event-tracker-config.key';
import { signalerLAdresse, suivreLesPagesVues } from './pages-affichees.stream';

export const EventTracker = (): null => {
  const config = inject(EVENT_TRACKER_CONFIG);
  const adresse = useLocation({ select: (location) => location.pathname + location.searchStr });

  useEffect(() => {
    initMatomoBrowser({ url: config?.url, siteId: config?.siteId, disableCookies: true });
    const pagesSuivies = suivreLesPagesVues();
    return () => pagesSuivies.unsubscribe();
  }, [config]);

  useEffect(() => {
    signalerLAdresse(adresse);
  }, [adresse]);

  return null;
};
