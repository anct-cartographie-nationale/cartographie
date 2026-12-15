'use client';

import type { ReactNode } from 'react';
import { useClientSnapshot } from './use-client-snapshot';

type ClientOnlyProps = {
  children: ReactNode;
};

const dansLeNavigateur = () => true;

export const ClientOnly = ({ children }: ClientOnlyProps) => (useClientSnapshot(dansLeNavigateur) ? children : null);
