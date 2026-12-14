import { key } from 'piqure';
import type { ComponentType, ReactNode } from 'react';
import type { DepartementWithCount, RegionWithCount } from '../api';

export type CarteProps = {
  regions: RegionWithCount[];
  departements: DepartementWithCount[];
  lieuxSlot?: ReactNode;
};

export const CARTE = key<ComponentType<CarteProps>>('carte');
