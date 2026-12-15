'use client';

import { Button } from '@arckit/daisyui/primitives';
import toast from 'react-hot-toast';
import { RiCrosshair2Line } from 'react-icons/ri';
import { autourHref, autourKey } from '@/libraries/inclusion-numerique-api/filters/autour';
import { inject } from '@/libraries/injection';
import { useRouter, useSearchParams } from '@/libraries/nextjs/shim';
import { requestResultsFocus } from '@/shared/ui/results-focus.stream';
import { GEOLOCALISATION } from '../../action/geolocalisation.key';
import { SE_GEOLOCALISER_ECHECS } from '../labels/se-geolocaliser-echecs.labels';

export const Geolocate = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const geolocaliser = inject(GEOLOCALISATION);

  const handleGeolocate = async () => {
    const resultat = await geolocaliser();

    if (resultat.statut !== 'trouvee') {
      toast.error(SE_GEOLOCALISER_ECHECS[resultat.statut]);
      return;
    }

    const { latitude: lat, longitude: lng } = resultat;

    requestResultsFocus(autourKey({ lat, lng }));
    router.push(autourHref({ lat, lng, geolocalise: '1' }, new URLSearchParams(searchParams)), { scroll: false });
  };

  return (
    <Button
      type='button'
      className='border-base-200 p-3 rounded'
      kind='btn-outline'
      color='btn-primary'
      scale='btn-lg'
      onClick={handleGeolocate}
      title='Se géolocaliser'
    >
      <RiCrosshair2Line size={24} />
    </Button>
  );
};
