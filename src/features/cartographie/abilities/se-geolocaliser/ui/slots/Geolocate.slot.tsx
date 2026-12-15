'use client';

import { Button } from '@arckit/daisyui/primitives';
import toast from 'react-hot-toast';
import { RiCrosshair2Line } from 'react-icons/ri';
import { inject } from '@/libraries/injection';
import { requestResultsFocus } from '@/libraries/map';
import { useRouter, useSearchParams } from '@/libraries/nextjs/shim';
import { GEOLOCALISATION } from '../../action/geolocalisation.key';
import { suiteDeLaGeolocalisation } from '../presenters/position-partagee.presenter';

export const Geolocate = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const geolocaliser = inject(GEOLOCALISATION);

  const handleGeolocate = async () => {
    const suite = suiteDeLaGeolocalisation(await geolocaliser(), new URLSearchParams(searchParams));

    if ('message' in suite) {
      toast.error(suite.message);
      return;
    }

    requestResultsFocus(suite.focus);
    router.push(suite.chemin, { scroll: false });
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
