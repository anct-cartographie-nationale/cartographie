import type { Address } from '@/libraries/geoplateforme';

export const nomDeLAdresse = (adresse: Pick<Address, 'name' | 'label'> | null): string => adresse?.name ?? adresse?.label ?? '';
