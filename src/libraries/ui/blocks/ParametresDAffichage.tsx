'use client';

import { Modal, ModalBox } from '@arckit/daisyui/primitives-client';
import { useTheme } from 'next-themes';
import { type ReactNode, useId, useState } from 'react';
import { RiCloseLine, RiComputerLine, RiContrastFill, RiMoonClearLine, RiSunLine } from 'react-icons/ri';

type Theme = 'light' | 'dark' | 'system';

const THEMES: readonly { valeur: Theme; libelle: string; aide?: string; illustration: ReactNode }[] = [
  { valeur: 'light', libelle: 'Thème clair', illustration: <RiSunLine /> },
  { valeur: 'dark', libelle: 'Thème sombre', illustration: <RiMoonClearLine /> },
  { valeur: 'system', libelle: 'Système', aide: 'Utilise les paramètres système.', illustration: <RiComputerLine /> }
];

const ChoixDuTheme = () => {
  const { theme = 'system', setTheme } = useTheme();
  const id = useId();

  return (
    <fieldset className='flex flex-col gap-3'>
      <legend className='mb-3'>Choisissez un thème pour personnaliser l’apparence du site.</legend>
      {THEMES.map(({ valeur, libelle, aide, illustration }) => (
        <label
          key={valeur}
          htmlFor={`${id}-${valeur}`}
          className='flex items-center gap-4 rounded-box border border-base-content/30 p-4 cursor-pointer has-checked:border-primary has-checked:ring-1 has-checked:ring-primary'
        >
          <input
            id={`${id}-${valeur}`}
            type='radio'
            name={`${id}-theme`}
            value={valeur}
            className='radio radio-primary shrink-0'
            checked={theme === valeur}
            onChange={() => setTheme(valeur)}
          />
          <span className='flex flex-col grow'>
            <span>{libelle}</span>
            {aide && <span className='text-xs text-base-content/80'>{aide}</span>}
          </span>
          <span aria-hidden='true' className='text-4xl shrink-0'>
            {illustration}
          </span>
        </label>
      ))}
    </fieldset>
  );
};

export const ParametresDAffichage = () => {
  const [ouvert, setOuvert] = useState(false);
  const titreId = useId();
  const fermer = () => setOuvert(false);

  return (
    <>
      <button
        type='button'
        className='link link-hover inline-flex min-h-6 items-center gap-1'
        aria-haspopup='dialog'
        onClick={() => setOuvert(true)}
      >
        <RiContrastFill aria-hidden='true' />
        Paramètres d’affichage
      </button>
      <Modal open={ouvert} onClose={fermer} responsive aria-labelledby={ouvert ? titreId : undefined}>
        <ModalBox size='max-w-md' fullWidth className='text-base text-base-content'>
          <div className='flex justify-end'>
            <button type='button' className='btn btn-sm btn-ghost' onClick={fermer}>
              Fermer
              <RiCloseLine aria-hidden='true' />
            </button>
          </div>
          <h2 id={titreId} className='text-2xl font-bold mb-4'>
            Paramètres d’affichage
          </h2>
          <ChoixDuTheme />
        </ModalBox>
      </Modal>
    </>
  );
};
