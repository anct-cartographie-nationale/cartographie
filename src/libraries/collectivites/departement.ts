export type Departement = {
  code: string;
  nom: string;
  slug: string;
  fuseauHoraire: string;
  zoom: number;
  localisation: {
    latitude: number;
    longitude: number;
  };
};

export const departementMatchingCode =
  (code?: string) =>
  (departement: { code: string }): boolean =>
    departement.code === code;

export const departementMatchingSlug =
  (slug?: string) =>
  (departement: { slug: string }): boolean =>
    departement.slug === slug;
