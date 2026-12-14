import { type LieuxSource, lieuxCacheSource } from '@/libraries/lieux-cache';

export const searchLieuxByNameFrom =
  ({ getAllLieux }: LieuxSource) =>
  async (query: string) => {
    const allLieux = await getAllLieux();
    const lowerQuery = query.toLowerCase();
    return allLieux
      .filter((lieu) => lieu.nom.toLowerCase().includes(lowerQuery))
      .slice(0, 10)
      .map(({ id, nom, latitude, longitude, adresse }) => ({ id, nom, latitude, longitude, adresse }));
  };

export const searchLieuxByName = searchLieuxByNameFrom(lieuxCacheSource);
