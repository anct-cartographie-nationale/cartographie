type Cadrage = {
  zoom: number;
  latitude: number;
  longitude: number;
};

type CadrageImpose = {
  zoom?: number | undefined;
  latitude?: number | undefined;
  longitude?: number | undefined;
};

type Territoire = {
  zoom: number;
  localisation: { latitude: number; longitude: number };
};

export const cadrage = ({ zoom, localisation }: Territoire, impose: CadrageImpose): Cadrage => ({
  zoom: Math.max(zoom, impose.zoom ?? zoom),
  latitude: impose.latitude ?? localisation.latitude,
  longitude: impose.longitude ?? localisation.longitude
});
