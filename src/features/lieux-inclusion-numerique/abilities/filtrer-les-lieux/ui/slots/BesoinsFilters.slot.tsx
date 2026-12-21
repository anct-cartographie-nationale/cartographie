'use client';

import { IndicatorBadge } from '@arckit/daisyui/primitives';
import { Trigger } from '@arckit/daisyui/primitives-client';
import { lazy } from 'react';
import { signalerUnChargementImpossible } from '@/configuration/telemetry/error-reporter/signaler-un-chargement-impossible';
import { endLoad, startLoad } from '@/libraries/map';
import { useQueryState, useRouter } from '@/libraries/nextjs/shim';
import { Popover } from '@/libraries/ui/primitives';
import { chargementAvecRepli } from '@/libraries/utils';
import { useTransitionWithCallback } from '@/libraries/utils/use-transition-with-callback';
import { ChampsIndisponibles } from '../components/ChampsIndisponibles';
import { useSoumissionALaFermeture } from '../hooks/use-soumission-a-la-fermeture';
import {
  filtresInchanges,
  listeDuParametre,
  nombreDeFiltresChoisis,
  parametreDeLaListe
} from '../presenters/filtres.presenter';

const BesoinsFiltersFields = lazy(
  chargementAvecRepli(
    () => import('../forms/BesoinsFiltersFields').then(({ BesoinsFiltersFields }) => BesoinsFiltersFields),
    ChampsIndisponibles,
    signalerUnChargementImpossible
  )
);

export const BesoinsFilters = () => {
  const router = useRouter();
  const [, startTransition] = useTransitionWithCallback(endLoad);
  const { soumission, soumettre } = useSoumissionALaFermeture();

  const [services, setServices] = useQueryState('services', { defaultValue: '' });

  const defaultValues = {
    services: listeDuParametre(services)
  };

  const selectedFiltersCount = nombreDeFiltresChoisis(defaultValues);

  const appliquer = (value: typeof defaultValues) => {
    if (filtresInchanges(defaultValues, value)) {
      return;
    }

    startTransition(async () => {
      await setServices(parametreDeLaListe(value.services));
      startLoad();
      router.refresh();
    });
  };

  return (
    <IndicatorBadge
      displayIndicator={selectedFiltersCount > 0}
      indicatorContent={selectedFiltersCount}
      className='!rounded-full font-bold'
      color='badge-primary'
      scale='badge-xs'
    >
      <Popover
        label='Filtrer par besoins'
        trigger={<Trigger>Besoins</Trigger>}
        className='border-base-200 rounded'
        contentClassName='w-110 ring ring-base-100 mt-2'
        color='btn-primary'
        kind='btn-outline'
        onClose={soumettre}
      >
        <BesoinsFiltersFields defaultValues={defaultValues} onSubmit={appliquer} soumission={soumission} />
      </Popover>
    </IndicatorBadge>
  );
};
