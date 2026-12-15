'use client';

import type { ReactNode } from 'react';
import { useClientSnapshot } from '@/libraries/utils';

type ClientOnlyProps = {
  children: ReactNode;
};

const dansLeNavigateur = () => true;

export const ClientOnly = ({ children }: ClientOnlyProps) => (useClientSnapshot(dansLeNavigateur) ? children : null);
