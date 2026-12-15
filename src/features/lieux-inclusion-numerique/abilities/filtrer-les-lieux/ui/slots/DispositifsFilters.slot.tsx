'use client';

import { IndicatorBadge } from '@arckit/daisyui/primitives';
import { Trigger } from '@arckit/daisyui/primitives-client';
import { useAppForm } from '@arckit/form';
import { endLoad, startLoad } from '@/libraries/map';
import { useQueryState, useRouter } from '@/libraries/nextjs/shim';
import { Popover } from '@/libraries/ui/primitives/popover';
import { useTransitionWithCallback } from '@/libraries/utils/use-transition-with-callback';
import {
  filtresInchanges,
  listeDuParametre,
  nombreDeFiltresChoisis,
  parametreDeLaListe
} from '../presenters/filtres.presenter';

const dispositifsOptions = [
  { label: 'Conseillers numériques', value: 'Conseillers numériques', id: 'conseillers-numeriques' },
  { label: 'France Services', value: 'France Services', id: 'france-services' }
];

export const DispositifsFilters = () => {
  const router = useRouter();
  const [, startTransition] = useTransitionWithCallback(endLoad);

  const [dispositifProgrammesNationaux, setDispositifProgrammesNationaux] = useQueryState('dispositif_programmes_nationaux', {
    defaultValue: ''
  });

  const defaultValues = {
    dispositifProgrammesNationaux: listeDuParametre(dispositifProgrammesNationaux)
  };

  const selectedFiltersCount = nombreDeFiltresChoisis(defaultValues);

  const form = useAppForm({
    defaultValues,
    onSubmit: ({ value }) => {
      if (filtresInchanges(defaultValues, value)) {
        return;
      }

      startTransition(async () => {
        await setDispositifProgrammesNationaux(parametreDeLaListe(value.dispositifProgrammesNationaux));
        startLoad();
        router.refresh();
      });
    }
  });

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
        onClose={form.handleSubmit}
      >
        <div className='p-8 flex flex-col gap-2'>
          <form.AppField name='dispositifProgrammesNationaux'>
            {(field) => <field.CheckboxGroup options={dispositifsOptions} isPending={false} />}
          </form.AppField>
        </div>
      </Popover>
    </IndicatorBadge>
  );
};
