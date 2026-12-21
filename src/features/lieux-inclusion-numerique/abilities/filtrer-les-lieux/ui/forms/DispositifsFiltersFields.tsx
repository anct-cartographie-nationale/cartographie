'use client';

import { useAppForm } from '@arckit/form';
import { type Soumission, useSoumettreALaFermeture } from '../hooks/use-soumission-a-la-fermeture';

const dispositifsOptions = [
  { label: 'Conseillers numériques', value: 'Conseillers numériques', id: 'conseillers-numeriques' },
  { label: 'France Services', value: 'France Services', id: 'france-services' }
];

type DispositifsFiltres = { dispositifProgrammesNationaux: string[] };

export const DispositifsFiltersFields = ({
  defaultValues,
  onSubmit,
  soumission
}: {
  defaultValues: DispositifsFiltres;
  onSubmit: (value: DispositifsFiltres) => void;
  soumission: Soumission;
}) => {
  const form = useAppForm({ defaultValues, onSubmit: ({ value }) => onSubmit(value) });
  useSoumettreALaFermeture(soumission, form.handleSubmit);

  return (
    <>
      <div className='p-8 flex flex-col gap-2'>
        <form.AppField name='dispositifProgrammesNationaux'>
          {(field) => <field.CheckboxGroup options={dispositifsOptions} isPending={false} />}
        </form.AppField>
      </div>
    </>
  );
};
