'use client';

import { Button } from '@arckit/daisyui/primitives';
import { ModalActions } from '@arckit/daisyui/primitives-client';
import { handleAction, handleSubmit, useAppForm } from '@arckit/form';
import { toastError } from '@arckit/nextjs/client';
import toast from 'react-hot-toast';
import { RiErrorWarningFill } from 'react-icons/ri';
import type { z } from 'zod';
import { useServerAction } from '@/configuration/nextjs/client';
import { inject } from '@/libraries/injection';
import { SubmitButton } from '@/libraries/ui/blocks';
import { SIGNALER_UNE_ERREUR_ACTION } from '../../action/signaler-une-erreur.key';
import { signalerUneErreurValidation } from '../../action/signaler-une-erreur.validation';
import { INFORMATIONS_INEXACTES } from '../../domain/signalement';
import { SIGNALER_UNE_ERREUR_ECHECS } from '../labels/signaler-une-erreur-echecs.labels';

const INFORMATIONS_OPTIONS = INFORMATIONS_INEXACTES.map((information, index) => ({
  label: information,
  value: information,
  id: `information-inexacte-${index}`
}));

const placerLeFocusSurLePremierChamp = (formulaire: HTMLFormElement | null) => formulaire?.querySelector('input')?.focus();

type LieuErrorReportFormProps = {
  titleId: string;
  lieuNom: string;
  lieuUrl: string;
  onBack: () => void;
  onSent: () => void;
};

export const LieuErrorReportForm = ({ titleId, lieuNom, lieuUrl, onBack, onSent }: LieuErrorReportFormProps) => {
  const [sendReport, isPending] = useServerAction(inject(SIGNALER_UNE_ERREUR_ACTION), {
    onSuccess: () => {
      toast.success('Votre signalement a bien été envoyé.');
      onSent();
    },
    onError: toastError((code) => SIGNALER_UNE_ERREUR_ECHECS[code])
  });

  const defaultValues: z.input<typeof signalerUneErreurValidation> = {
    lieuNom,
    lieuUrl,
    informations: [],
    precision: '',
    email: ''
  };

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: signalerUneErreurValidation },
    onSubmit: handleAction(sendReport)
  });

  return (
    <>
      <h2 id={titleId} className='text-2xl font-bold mb-2'>
        Signaler une erreur
      </h2>
      <p className='mb-6'>
        Indiquez ce qui est inexact sur la fiche de ce lieu. L’équipe de la cartographie vérifiera l’information et la corrigera
        si besoin.
      </p>
      <form ref={placerLeFocusSurLePremierChamp} onSubmit={handleSubmit(form)} className='flex flex-col gap-6' noValidate>
        <form.AppField name='informations'>
          {(field) => (
            <fieldset>
              <legend className='font-semibold'>Quelle information est inexacte ?</legend>
              <p className='text-sm text-neutral mb-3'>Plusieurs choix possibles</p>
              <div className='flex flex-col gap-2'>
                <field.CheckboxGroup options={INFORMATIONS_OPTIONS} isPending={isPending} />
              </div>
              <field.Error icon={<RiErrorWarningFill aria-hidden={true} />} className='text-error-content text-xs mt-3' />
            </fieldset>
          )}
        </form.AppField>
        <form.AppField name='precision'>
          {(field) => (
            <div>
              <field.Label>Précisez l’erreur</field.Label>
              <p className='text-sm text-neutral mb-2'>Par exemple : le lieu est fermé le samedi depuis septembre.</p>
              <field.Textarea isPending={isPending} rows={3} className='w-full' />
              <field.Error icon={<RiErrorWarningFill aria-hidden={true} />} className='text-error-content text-xs mt-3' />
            </div>
          )}
        </form.AppField>
        <form.AppField name='email'>
          {(field) => (
            <div>
              <field.Label>Votre adresse e-mail (facultatif)</field.Label>
              <p className='text-sm text-neutral mb-2'>Pour être informé de la correction. Format attendu : nom@domaine.fr</p>
              <field.Input isPending={isPending} type='email' autoComplete='email' className='w-full' />
              <field.Error icon={<RiErrorWarningFill aria-hidden={true} />} className='text-error-content text-xs mt-3' />
            </div>
          )}
        </form.AppField>
        <ModalActions>
          <Button type='button' color='btn-primary' kind='btn-outline' onClick={onBack}>
            Retour
          </Button>
          <SubmitButton color='btn-primary' isLoading={isPending} pendingLabel='Envoi en cours'>
            Envoyer le signalement
          </SubmitButton>
        </ModalActions>
      </form>
    </>
  );
};
