export type MapPosition = { latitude?: number; longitude?: number; zoom?: number };

const nombreFini = (valeur: string | undefined): number | undefined => {
  const nombre = valeur === undefined ? Number.NaN : Number.parseFloat(valeur);
  return Number.isFinite(nombre) ? nombre : undefined;
};

const renseignee = ([, valeur]: [string, number | undefined]): boolean => valeur !== undefined;

export const lireMapPosition = (parametres: Readonly<Record<string, string>>): MapPosition =>
  Object.fromEntries(
    Object.entries({
      latitude: nombreFini(parametres['latitude']),
      longitude: nombreFini(parametres['longitude']),
      zoom: nombreFini(parametres['zoom'])
    }).filter(renseignee)
  );
