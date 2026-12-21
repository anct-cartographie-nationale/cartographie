'use client';

import { useAppForm } from '@arckit/form';
import { type Soumission, useSoumettreALaFermeture } from '../hooks/use-soumission-a-la-fermeture';

const publicsSpecifiquementAdressesTrancheAgeOptions = [
  { label: 'Jeunes', value: 'Jeunes', id: 'jeunes' },
  { label: 'Seniors', value: 'Seniors', id: 'seniors' }
];

const publicsSpecifiquementAdressesSituationOptions = [
  { label: 'Étudiants', value: 'Étudiants', id: 'etudiants' },
  { label: 'Familles et/ou enfants', value: 'Familles et/ou enfants', id: 'familles-et-ou-enfants' }
];

const priseEnChargeSpecifiqueSituationOptions = [
  { label: 'Langues étrangères', value: 'Langues étrangères', id: 'langues-etrangeres' }
];

const priseEnChargeSpecifiqueAccessibiliteOptions = [
  { label: 'Illettrisme', value: 'Illettrisme', id: 'illettrisme' },
  { label: 'Handicaps moteurs', value: 'Handicaps moteurs', id: 'handicaps-moteurs' },
  { label: 'Handicaps mentaux', value: 'Handicaps mentaux', id: 'handicaps-mentaux' },
  { label: 'Surdité', value: 'Surdité', id: 'surdite' },
  { label: 'Déficience visuelle', value: 'Déficience visuelle', id: 'visuelle' }
];

type PublicCibleFiltres = { publicsSpecifiquementAdresses: string[]; priseEnChargeSpecifique: string[] };

export const PublicCibleFiltersFields = ({
  defaultValues,
  onSubmit,
  soumission
}: {
  defaultValues: PublicCibleFiltres;
  onSubmit: (value: PublicCibleFiltres) => void;
  soumission: Soumission;
}) => {
  const form = useAppForm({ defaultValues, onSubmit: ({ value }) => onSubmit(value) });
  useSoumettreALaFermeture(soumission, form.handleSubmit);

  return (
    <>
      <div className='p-8 border-b border-b-base-200'>
        <p className='font-bold text-sm mb-2'>Tranche d’âge</p>
        <div className='flex flex-col gap-2'>
          <form.AppField name='publicsSpecifiquementAdresses'>
            {(field) => <field.CheckboxGroup options={publicsSpecifiquementAdressesTrancheAgeOptions} isPending={false} />}
          </form.AppField>
        </div>
      </div>
      <div className='p-8 border-b border-b-base-200'>
        <p className='font-bold text-sm mb-2'>Situation</p>
        <div className='flex flex-col gap-2'>
          <form.AppField name='publicsSpecifiquementAdresses'>
            {(field) => <field.CheckboxGroup options={publicsSpecifiquementAdressesSituationOptions} isPending={false} />}
          </form.AppField>
          <form.AppField name='priseEnChargeSpecifique'>
            {(field) => <field.CheckboxGroup options={priseEnChargeSpecifiqueSituationOptions} isPending={false} />}
          </form.AppField>
        </div>
      </div>
      <div className='p-8'>
        <p className='font-bold text-sm mb-2'>Accessibilité</p>
        <div className='flex flex-col gap-2'>
          <form.AppField name='priseEnChargeSpecifique'>
            {(field) => <field.CheckboxGroup options={priseEnChargeSpecifiqueAccessibiliteOptions} isPending={false} />}
          </form.AppField>
        </div>
      </div>
    </>
  );
};
