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

const PublicCibleFiltersFields = lazy(
  chargementAvecRepli(
    () => import('../forms/PublicCibleFiltersFields').then(({ PublicCibleFiltersFields }) => PublicCibleFiltersFields),
    ChampsIndisponibles,
    signalerUnChargementImpossible
  )
);

export const PublicCibleFilters = () => {
  const router = useRouter();
  const [, startTransition] = useTransitionWithCallback(endLoad);
  const { soumission, soumettre } = useSoumissionALaFermeture();

  const [publicsSpecifiquementAdresses, setPublicsSpecifiquementAdresses] = useQueryState('publics_specifiquement_adresses', {
    defaultValue: ''
  });

  const [priseEnChargeSpecifique, setPriseEnChargeSpecifique] = useQueryState('prise_en_charge_specifique', {
    defaultValue: ''
  });

  const defaultValues = {
    publicsSpecifiquementAdresses: listeDuParametre(publicsSpecifiquementAdresses),
    priseEnChargeSpecifique: listeDuParametre(priseEnChargeSpecifique)
  };

  const selectedFiltersCount = nombreDeFiltresChoisis(defaultValues);

  const appliquer = (value: typeof defaultValues) => {
    if (filtresInchanges(defaultValues, value)) {
      return;
    }

    startTransition(async () => {
      await Promise.all([
        setPublicsSpecifiquementAdresses(parametreDeLaListe(value.publicsSpecifiquementAdresses)),
        setPriseEnChargeSpecifique(parametreDeLaListe(value.priseEnChargeSpecifique))
      ]);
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
        label='Filtrer par public cible'
        trigger={<Trigger>Public cible</Trigger>}
        className='border-base-200 rounded'
        contentClassName='w-110 ring ring-base-100 mt-2'
        color='btn-primary'
        kind='btn-outline'
        onClose={soumettre}
      >
        <PublicCibleFiltersFields defaultValues={defaultValues} onSubmit={appliquer} soumission={soumission} />
      </Popover>
    </IndicatorBadge>
  );
};
