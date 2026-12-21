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

const DispositifsFiltersFields = lazy(
  chargementAvecRepli(
    () => import('../forms/DispositifsFiltersFields').then(({ DispositifsFiltersFields }) => DispositifsFiltersFields),
    ChampsIndisponibles,
    signalerUnChargementImpossible
  )
);

export const DispositifsFilters = () => {
  const router = useRouter();
  const [, startTransition] = useTransitionWithCallback(endLoad);
  const { soumission, soumettre } = useSoumissionALaFermeture();

  const [dispositifProgrammesNationaux, setDispositifProgrammesNationaux] = useQueryState('dispositif_programmes_nationaux', {
    defaultValue: ''
  });

  const defaultValues = {
    dispositifProgrammesNationaux: listeDuParametre(dispositifProgrammesNationaux)
  };

  const selectedFiltersCount = nombreDeFiltresChoisis(defaultValues);

  const appliquer = (value: typeof defaultValues) => {
    if (filtresInchanges(defaultValues, value)) {
      return;
    }

    startTransition(async () => {
      await setDispositifProgrammesNationaux(parametreDeLaListe(value.dispositifProgrammesNationaux));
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
        label='Filtrer par dispositifs'
        trigger={<Trigger>Dispositifs</Trigger>}
        className='border-base-200 rounded'
        contentClassName='w-110 ring ring-base-100 mt-2'
        color='btn-primary'
        kind='btn-outline'
        onClose={soumettre}
      >
        <DispositifsFiltersFields defaultValues={defaultValues} onSubmit={appliquer} soumission={soumission} />
      </Popover>
    </IndicatorBadge>
  );
};
