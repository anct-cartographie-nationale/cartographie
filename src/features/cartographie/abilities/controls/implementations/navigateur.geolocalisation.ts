import type { Geolocalisation, ResultatDeLaGeolocalisation } from '../injection/geolocalisation.key';

const DELAI_MAXIMAL_EN_MS = 5000;

const OPTIONS: PositionOptions = { enableHighAccuracy: true, timeout: DELAI_MAXIMAL_EN_MS, maximumAge: 0 };

export const geolocalisationDuNavigateur: Geolocalisation = () =>
  navigator.geolocation
    ? new Promise<ResultatDeLaGeolocalisation>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          ({ coords: { latitude, longitude } }) => resolve({ statut: 'trouvee', latitude, longitude }),
          () => resolve({ statut: 'introuvable' }),
          OPTIONS
        );
      })
    : Promise.resolve({ statut: 'non-supportee' });
