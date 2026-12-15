'use client';

import { Button } from '@arckit/daisyui/primitives';
import { ModalActions } from '@arckit/daisyui/primitives-client';
import { handleAction, handleSubmit, useAppForm } from '@arckit/form';
import { toastError } from '@arckit/nextjs/client';
import toast from 'react-hot-toast';
import { RiErrorWarningFill } from 'react-icons/ri';
import { useServerAction } from '@/configuration/nextjs/client';
import { inject } from '@/libraries/injection';
import { SubmitButton } from '@/libraries/ui/blocks/submit-button';
import { ENVOYER_UN_MESSAGE_ACTION } from '../../action/envoyer-un-message.key';
import { envoyerUnMessageValidation } from '../../action/envoyer-un-message.validation';
import { STATUTS, TYPES_DE_DEMANDE } from '../../domain/demande-de-contact';

const STATUT_OPTIONS = STATUTS.map((statut) => ({ label: statut, value: statut }));

const TYPE_DEMANDE_OPTIONS = TYPES_DE_DEMANDE.map((typeDemande) => ({ label: typeDemande, value: typeDemande }));

type ContactFormProps = {
  onClose: () => void;
};

const ERROR_MESSAGES: Record<string, string> = {
  'internal-error': "Une erreur est survenue lors de l'envoi de votre message. Veuillez réessayer."
};

const contactErrorMessage = (code: string): string => ERROR_MESSAGES[code] ?? 'Une erreur est survenue. Veuillez réessayer.';

export const ContactForm = ({ onClose }: ContactFormProps) => {
  const [envoyerUnMessage, isPending] = useServerAction(inject(ENVOYER_UN_MESSAGE_ACTION), {
    onSuccess: () => {
      toast.success('Votre message a bien été envoyé.');
      form.reset();
      onClose();
    },
    onError: toastError(contactErrorMessage)
  });

  const form = useAppForm({
    defaultValues: {
      prenom: '',
      nom: '',
      email: '',
      statut: '',
      pageUrl: '',
      typeDemande: '',
      description: ''
    },
    validators: {
      onSubmit: envoyerUnMessageValidation
    },
    onSubmit: handleAction(envoyerUnMessage)
  });

  const handleCancel = () => {
    form.reset();
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(form)} className='flex flex-col gap-4'>
      <p className='text-xs text-neutral'>
        <span className='text-error-content'>*</span> Champs obligatoires
      </p>
      <form.AppField name='prenom'>
        {(field) => (
          <div>
            <field.Label required>Prénom</field.Label>
            <field.Input isPending={isPending} className='w-full' />
            <field.Error icon={<RiErrorWarningFill aria-hidden={true} />} className='text-error-content text-xs mt-3' />
          </div>
        )}
      </form.AppField>
      <form.AppField name='nom'>
        {(field) => (
          <div>
            <field.Label required>Nom</field.Label>
            <field.Input isPending={isPending} className='w-full' />
            <field.Error icon={<RiErrorWarningFill aria-hidden={true} />} className='text-error-content text-xs mt-3' />
          </div>
        )}
      </form.AppField>
      <form.AppField name='email'>
        {(field) => (
          <div>
            <field.Label required>Adresse e-mail</field.Label>
            <field.Input isPending={isPending} type='email' placeholder='votre@email.fr' className='w-full' />
            <field.Error icon={<RiErrorWarningFill aria-hidden={true} />} className='text-error-content text-xs mt-3' />
          </div>
        )}
      </form.AppField>
      <form.AppField name='statut'>
        {(field) => (
          <div>
            <field.Label required>Statut</field.Label>
            <field.Select isPending={isPending} className='w-full'>
              <option value='' disabled>
                Sélectionnez votre statut
              </option>
              {STATUT_OPTIONS.map(({ label, value }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </field.Select>
            <field.Error icon={<RiErrorWarningFill aria-hidden={true} />} className='text-error-content text-xs mt-3' />
          </div>
        )}
      </form.AppField>
      <form.AppField name='typeDemande'>
        {(field) => (
          <div>
            <field.Label required>Type de demande</field.Label>
            <field.Select isPending={isPending} className='w-full'>
              <option value='' disabled>
                Sélectionnez le type de demande
              </option>
              {TYPE_DEMANDE_OPTIONS.map(({ label, value }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </field.Select>
            <field.Error icon={<RiErrorWarningFill aria-hidden={true} />} className='text-error-content text-xs mt-3' />
          </div>
        )}
      </form.AppField>
      <form.AppField name='pageUrl'>
        {(field) => (
          <div>
            <field.Label>URL de la page concernée</field.Label>
            <field.Input isPending={isPending} placeholder='https://...' className='w-full' />
            <field.Error icon={<RiErrorWarningFill aria-hidden={true} />} className='text-error-content text-xs mt-3' />
          </div>
        )}
      </form.AppField>
      <form.AppField name='description'>
        {(field) => (
          <div>
            <field.Label>Description</field.Label>
            <field.Textarea
              isPending={isPending}
              rows={5}
              placeholder='Décrivez votre demande en précisant les éléments concernés (titre, horaires, services, aidant rattaché...)'
              className='w-full'
            />
          </div>
        )}
      </form.AppField>
      <ModalActions>
        <Button type='button' color='btn-primary' kind='btn-outline' onClick={handleCancel}>
          Annuler
        </Button>
        <SubmitButton color='btn-primary' isLoading={isPending} pendingLabel='Envoi en cours'>
          Envoyer
        </SubmitButton>
      </ModalActions>
    </form>
  );
};
