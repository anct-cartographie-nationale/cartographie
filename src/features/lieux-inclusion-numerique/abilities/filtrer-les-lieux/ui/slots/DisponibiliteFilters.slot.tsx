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
  disponibiliteDuParametre,
  type FiltresDeDisponibilite,
  filtresInchanges,
  nombreDeFiltresChoisis,
  parametresDeDisponibilite,
  sourcesProposees
} from '../presenters/filtres.presenter';

const DisponibiliteFiltersFields = lazy(
  chargementAvecRepli(
    () => import('../forms/DisponibiliteFiltersFields').then(({ DisponibiliteFiltersFields }) => DisponibiliteFiltersFields),
    ChampsIndisponibles,
    signalerUnChargementImpossible
  )
);

const useFiltresDansLAdresse = () => {
  const [fraisACharge, setFraisACharge] = useQueryState('frais_a_charge', { defaultValue: '' });
  const [priseRdv, setPriseRdv] = useQueryState('prise_rdv', { defaultValue: '' });
  const [ouvertActuellement, setOuvertActuellement] = useQueryState('ouvert_actuellement', { defaultValue: '' });
  const [ouvertLeWeekEnd, setOuvertLeWeekEnd] = useQueryState('ouvert_le_week_end', { defaultValue: '' });
  const [source, setSource] = useQueryState('source', { defaultValue: '' });

  return {
    defaultValues: disponibiliteDuParametre({ fraisACharge, priseRdv, ouvertActuellement, ouvertLeWeekEnd, source }),
    enregistrer: async (value: FiltresDeDisponibilite) => {
      const parametres = parametresDeDisponibilite(value, new Date());
      await setFraisACharge(parametres.fraisACharge);
      await setPriseRdv(parametres.priseRdv);
      await setOuvertActuellement(parametres.ouvertActuellement);
      await setOuvertLeWeekEnd(parametres.ouvertLeWeekEnd);
      await setSource(parametres.source);
    }
  };
};

export const DisponibiliteFilters = ({ sources }: { sources: string[] }) => {
  const router = useRouter();
  const [, startTransition] = useTransitionWithCallback(endLoad);
  const { soumission, soumettre } = useSoumissionALaFermeture();

  const { defaultValues, enregistrer } = useFiltresDansLAdresse();
  const { source } = defaultValues;

  const sourceOptions = sourcesProposees(sources, source);

  const selectedFiltersCount = nombreDeFiltresChoisis(defaultValues);

  const appliquer = (value: FiltresDeDisponibilite) => {
    if (filtresInchanges(defaultValues, value)) {
      return;
    }

    startTransition(async () => {
      await enregistrer(value);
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
        label='Filtrer par disponibilité'
        trigger={<Trigger>Disponibilité</Trigger>}
        className='border-base-200 rounded'
        contentClassName='w-110 ring ring-base-100 mt-2'
        color='btn-primary'
        kind='btn-outline'
        onClose={soumettre}
      >
        <DisponibiliteFiltersFields
          defaultValues={defaultValues}
          sourceOptions={sourceOptions}
          onSubmit={appliquer}
          soumission={soumission}
        />
      </Popover>
    </IndicatorBadge>
  );
};
