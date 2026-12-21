'use client';

import { useAppForm } from '@arckit/form';
import { type Soumission, useSoumettreALaFermeture } from '../hooks/use-soumission-a-la-fermeture';

const apprentissageOptions = [
  {
    label: 'Maîtrise des outils numériques du quotidien',
    value: 'Maîtrise des outils numériques du quotidien',
    id: 'maitrise-des-outils-numeriques-du-quotidien'
  },
  {
    label: 'Utilisation sécurisée du numérique',
    value: 'Utilisation sécurisée du numérique',
    id: 'utilisation-securisee-du-numerique'
  },
  {
    label: 'Parentalité et éducation avec le numérique',
    value: 'Parentalité et éducation avec le numérique',
    id: 'parentalite-et-education-avec-le-numerique'
  },
  { label: 'Loisirs et créations numériques', value: 'Loisirs et créations numériques', id: 'loisirs-et-creations-numeriques' },
  {
    label: 'Compréhension du monde numérique',
    value: 'Compréhension du monde numérique',
    id: 'comprehension-du-monde-numerique'
  }
];

const demarchesOptions = [
  {
    label: 'Aide aux démarches administratives',
    value: 'Aide aux démarches administratives',
    id: 'aide-aux-demarches-administratives'
  },
  {
    label: 'Insertion professionnelle via le numérique',
    value: 'Insertion professionnelle via le numérique',
    id: 'insertion-professionnelle-via-le-numerique'
  }
];

const materielOptions = [
  {
    label: 'Accès internet et matériel informatique',
    value: 'Accès internet et matériel informatique',
    id: 'acces-internet-et-materiel-informatique'
  },
  {
    label: 'Acquisition de matériel informatique à prix solidaire',
    value: 'Acquisition de matériel informatique à prix solidaire',
    id: 'acquisition-de-materiel-informatique-a-prix-solidaire'
  }
];

type BesoinsFiltres = { services: string[] };

export const BesoinsFiltersFields = ({
  defaultValues,
  onSubmit,
  soumission
}: {
  defaultValues: BesoinsFiltres;
  onSubmit: (value: BesoinsFiltres) => void;
  soumission: Soumission;
}) => {
  const form = useAppForm({ defaultValues, onSubmit: ({ value }) => onSubmit(value) });
  useSoumettreALaFermeture(soumission, form.handleSubmit);

  return (
    <>
      <div className='p-8 border-b border-b-base-200'>
        <p className='font-bold text-sm mb-2'>Apprentissage</p>
        <div className='flex flex-col gap-2'>
          <form.AppField name='services'>
            {(field) => <field.CheckboxGroup options={apprentissageOptions} isPending={false} />}
          </form.AppField>
        </div>
      </div>
      <div className='p-8 border-b border-b-base-200'>
        <p className='font-bold text-sm mb-2'>Démarches</p>
        <div className='flex flex-col gap-2'>
          <form.AppField name='services'>
            {(field) => <field.CheckboxGroup options={demarchesOptions} isPending={false} />}
          </form.AppField>
        </div>
      </div>
      <div className='p-8'>
        <p className='font-bold text-sm mb-2'>Matériel</p>
        <div className='flex flex-col gap-2'>
          <form.AppField name='services'>
            {(field) => <field.CheckboxGroup options={materielOptions} isPending={false} />}
          </form.AppField>
        </div>
      </div>
    </>
  );
};
