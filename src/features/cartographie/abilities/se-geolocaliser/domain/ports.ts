export type ResultatDeLaGeolocalisation =
  | { readonly statut: 'trouvee'; readonly latitude: number; readonly longitude: number }
  | { readonly statut: 'introuvable' }
  | { readonly statut: 'non-supportee' };

export type Geolocalisation = () => Promise<ResultatDeLaGeolocalisation>;
