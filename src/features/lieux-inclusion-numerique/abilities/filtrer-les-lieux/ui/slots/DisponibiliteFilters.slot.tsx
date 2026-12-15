'use client';

import { IndicatorBadge } from '@arckit/daisyui/primitives';
import { Trigger } from '@arckit/daisyui/primitives-client';
import { useAppForm } from '@arckit/form';
import { endLoad, startLoad } from '@/libraries/map';
import { useQueryState, useRouter } from '@/libraries/nextjs/shim';
import { Popover } from '@/libraries/ui/primitives/Popover';
import { useTransitionWithCallback } from '@/libraries/utils/use-transition-with-callback';
import {
  disponibiliteDuParametre,
  type FiltresDeDisponibilite,
  filtresInchanges,
  nombreDeFiltresChoisis,
  parametresDeDisponibilite,
  sourcesProposees
} from '../presenters/filtres.presenter';

const fraisAChargeOptions = [{ label: 'Gratuit', value: 'Gratuit', id: 'gratuit' }];

const priseRdvOptions = [{ label: 'Prise de RDV en ligne', value: 'Prise de RDV en ligne', id: 'prise-de-rdv-en-ligne' }];

const ouvertActuellementOptions = [{ label: 'Ouvert actuellement', value: 'true', id: 'ouvert-actuellement' }];

const ouvertLeWeekEndOptions = [{ label: 'Ouvert le week-end', value: 'true', id: 'ouvert-le-week-end' }];

const CASES_A_COCHER = [
  { name: 'ouvertActuellement', options: ouvertActuellementOptions },
  { name: 'ouvertLeWeekEnd', options: ouvertLeWeekEndOptions },
  { name: 'fraisACharge', options: fraisAChargeOptions },
  { name: 'priseRdv', options: priseRdvOptions }
] as const;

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

  const { defaultValues, enregistrer } = useFiltresDansLAdresse();
  const { source } = defaultValues;

  const sourceOptions = sourcesProposees(sources, source);

  const selectedFiltersCount = nombreDeFiltresChoisis(defaultValues);

  const form = useAppForm({
    defaultValues,
    onSubmit: ({ value }) => {
      if (filtresInchanges(defaultValues, value)) {
        return;
      }

      startTransition(async () => {
        await enregistrer(value);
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
        label='Filtrer par disponibilité'
        trigger={<Trigger>Disponibilité</Trigger>}
        className='border-base-200 rounded'
        contentClassName='w-110 ring ring-base-100 mt-2'
        color='btn-primary'
        kind='btn-outline'
        onClose={form.handleSubmit}
      >
        <div className='p-8 flex flex-col gap-2'>
          {CASES_A_COCHER.map(({ name, options }) => (
            <form.AppField key={name} name={name}>
              {(field) => <field.CheckboxGroup options={options} isPending={false} />}
            </form.AppField>
          ))}
          <div className='flex flex-col gap-2'>
            <p className='font-bold text-sm'>Source</p>
            <form.AppField name='source'>
              {(field) => (
                <field.Select isPending={false} aria-label='Source de données'>
                  <option value=''>Toutes les sources</option>
                  {sourceOptions.map((sourceOption) => (
                    <option key={sourceOption} value={sourceOption}>
                      {sourceOption}
                    </option>
                  ))}
                </field.Select>
              )}
            </form.AppField>
          </div>
        </div>
      </Popover>
    </IndicatorBadge>
  );
};
