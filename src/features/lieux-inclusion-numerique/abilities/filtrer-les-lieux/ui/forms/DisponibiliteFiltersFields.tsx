'use client';

import { useAppForm } from '@arckit/form';
import { type Soumission, useSoumettreALaFermeture } from '../hooks/use-soumission-a-la-fermeture';
import type { FiltresDeDisponibilite } from '../presenters/filtres.presenter';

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

export const DisponibiliteFiltersFields = ({
  defaultValues,
  sourceOptions,
  onSubmit,
  soumission
}: {
  defaultValues: FiltresDeDisponibilite;
  sourceOptions: readonly string[];
  onSubmit: (value: FiltresDeDisponibilite) => void;
  soumission: Soumission;
}) => {
  const form = useAppForm({ defaultValues, onSubmit: ({ value }) => onSubmit(value) });
  useSoumettreALaFermeture(soumission, form.handleSubmit);

  return (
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
  );
};
