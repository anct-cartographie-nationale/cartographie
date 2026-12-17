'use client';

import { Select } from '@arckit/daisyui/primitives';
import { useId, useState } from 'react';
import { type Departement, departements, type Region, regions } from '@/libraries/collectivites';
import { inject } from '@/libraries/injection';
import { TERRITOIRE_SOURCE } from '../../action/territoire-source.key';
import {
  type Commune,
  type Epci,
  type Territoire,
  type TerritoireType,
  territoireFromCommune,
  territoireFromDepartement,
  territoireFromEpci,
  territoireFromRegion
} from '../../domain/territoire';
import { sortedByCode, sortedByNom } from '../presenters/territoire-picker.presenter';
import { TerritoireSearch } from './TerritoireSearch';

const TERRITOIRE_TYPES: { value: TerritoireType; label: string }[] = [
  { value: 'region', label: 'Région' },
  { value: 'departement', label: 'Département' },
  { value: 'epci', label: 'Intercommunalité' },
  { value: 'commune', label: 'Commune' }
];

const epciDetail = ({ communes }: Epci): string => `${communes.length} communes`;

const sortedRegions: Region[] = sortedByNom(regions);
const sortedDepartements: Departement[] = sortedByCode(departements);

type TerritoirePickerProps = {
  onChange: (territoire: Territoire | null) => void;
};

const ChoixDeLEchelle = ({ type, choisir }: { type: TerritoireType; choisir: (type: TerritoireType) => void }) => (
  <fieldset className='fieldset'>
    <legend className='fieldset-legend text-base'>Échelle du territoire</legend>
    <div className='flex flex-wrap gap-4'>
      {TERRITOIRE_TYPES.map(({ value, label }) => (
        <label key={value} className='flex items-center gap-2 cursor-pointer'>
          <input
            type='radio'
            name='territoire-type'
            className='radio radio-primary'
            value={value}
            checked={type === value}
            onChange={() => choisir(value)}
          />
          {label}
        </label>
      ))}
    </div>
  </fieldset>
);

const ChoixDeLaRegion = ({ selectId, onChange }: { selectId: string } & TerritoirePickerProps) => (
  <div>
    <label htmlFor={selectId} className='mb-1 block'>
      Région
    </label>
    <Select
      id={selectId}
      className='w-full bg-input'
      defaultValue=''
      onChange={(event) => {
        const region = sortedRegions.find(({ code }) => code === event.target.value);
        onChange(region ? territoireFromRegion(region) : null);
      }}
    >
      <option value='' disabled>
        Sélectionnez une région
      </option>
      {sortedRegions.map(({ code, nom }) => (
        <option key={code} value={code}>
          {nom}
        </option>
      ))}
    </Select>
  </div>
);

export const TerritoirePicker = ({ onChange }: TerritoirePickerProps) => {
  const [type, setType] = useState<TerritoireType>('departement');
  const selectId = useId();
  const { searchCommunes, searchEpcis } = inject(TERRITOIRE_SOURCE);

  const changeType = (nextType: TerritoireType) => {
    setType(nextType);
    onChange(null);
  };

  const selectEpci = (epci: Epci) => onChange(territoireFromEpci(epci, departements, regions));

  const selectCommune = (commune: Commune) => onChange(territoireFromCommune(commune, departements, regions));

  return (
    <div className='flex flex-col gap-4'>
      <ChoixDeLEchelle type={type} choisir={changeType} />
      {type === 'region' && <ChoixDeLaRegion selectId={selectId} onChange={onChange} />}
      {type === 'departement' && (
        <div>
          <label htmlFor={selectId} className='mb-1 block'>
            Département
          </label>
          <Select
            id={selectId}
            className='w-full bg-input'
            defaultValue=''
            onChange={(event) => {
              const departement = sortedDepartements.find(({ code }) => code === event.target.value);
              onChange(departement ? territoireFromDepartement(departement, regions) : null);
            }}
          >
            <option value='' disabled>
              Sélectionnez un département
            </option>
            {sortedDepartements.map(({ code, nom }) => (
              <option key={code} value={code}>
                {code} - {nom}
              </option>
            ))}
          </Select>
        </div>
      )}
      {type === 'epci' && (
        <TerritoireSearch
          key='epci'
          source='intercommunalités'
          label='Intercommunalité (communauté de communes, agglomération, métropole)'
          placeholder="Nom de l'intercommunalité"
          search={searchEpcis}
          onSelect={selectEpci}
          itemToDetail={epciDetail}
        />
      )}
      {type === 'commune' && (
        <TerritoireSearch
          key='commune'
          source='communes'
          label='Commune'
          placeholder='Nom ou code postal'
          search={searchCommunes}
          onSelect={selectCommune}
        />
      )}
    </div>
  );
};
