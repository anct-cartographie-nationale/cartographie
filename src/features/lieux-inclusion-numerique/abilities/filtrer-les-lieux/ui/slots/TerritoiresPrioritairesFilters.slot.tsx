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

const TerritoiresPrioritairesFiltersFields = lazy(
  chargementAvecRepli(
    () =>
      import('../forms/TerritoiresPrioritairesFiltersFields').then(
        ({ TerritoiresPrioritairesFiltersFields }) => TerritoiresPrioritairesFiltersFields
      ),
    ChampsIndisponibles,
    signalerUnChargementImpossible
  )
);

export const TerritoiresPrioritairesFilters = () => {
  const router = useRouter();
  const [, startTransition] = useTransitionWithCallback(endLoad);
  const { soumission, soumettre } = useSoumissionALaFermeture();

  const [autresFormationsLabels, setAutresFormationsLabels] = useQueryState('autres_formations_labels', { defaultValue: '' });

  const defaultValues = {
    autresFormationsLabels: listeDuParametre(autresFormationsLabels)
  };

  const selectedFiltersCount = nombreDeFiltresChoisis(defaultValues);

  const appliquer = (value: typeof defaultValues) => {
    if (filtresInchanges(defaultValues, value)) {
      return;
    }

    startTransition(async () => {
      await setAutresFormationsLabels(parametreDeLaListe(value.autresFormationsLabels));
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
        label='Filtrer par territoires prioritaires'
        trigger={<Trigger>Territoires prioritaires</Trigger>}
        className='border-base-200 rounded'
        contentClassName='w-110 ring ring-base-100 mt-2'
        color='btn-primary'
        kind='btn-outline'
        onClose={soumettre}
      >
        <TerritoiresPrioritairesFiltersFields defaultValues={defaultValues} onSubmit={appliquer} soumission={soumission} />
      </Popover>
    </IndicatorBadge>
  );
};
