'use client';

import { useAppForm } from '@arckit/form';
import { type Soumission, useSoumettreALaFermeture } from '../hooks/use-soumission-a-la-fermeture';

const territoiresOptions = [
  { label: 'QPV', value: 'QPV', hint: 'Quartier prioritaire de la ville', id: 'qpv' },
  { label: 'FRR', value: 'ZRR', hint: 'France Ruralité Revitalisation', id: 'frr' }
];

type TerritoiresPrioritairesFiltres = { autresFormationsLabels: string[] };

export const TerritoiresPrioritairesFiltersFields = ({
  defaultValues,
  onSubmit,
  soumission
}: {
  defaultValues: TerritoiresPrioritairesFiltres;
  onSubmit: (value: TerritoiresPrioritairesFiltres) => void;
  soumission: Soumission;
}) => {
  const form = useAppForm({ defaultValues, onSubmit: ({ value }) => onSubmit(value) });
  useSoumettreALaFermeture(soumission, form.handleSubmit);

  return (
    <>
      <div className='p-8 flex flex-col gap-2'>
        <form.AppField name='autresFormationsLabels'>
          {(field) => (
            <field.CheckboxGroup
              options={territoiresOptions.map(({ label, hint, ...rest }) => ({
                label: (
                  <span className='flex flex-col leading-tight'>
                    <span>{label}</span>
                    {hint && <span className='text-xs text-base-500'>{hint}</span>}
                  </span>
                ),
                ...rest
              }))}
              isPending={false}
            />
          )}
        </form.AppField>
      </div>
    </>
  );
};
