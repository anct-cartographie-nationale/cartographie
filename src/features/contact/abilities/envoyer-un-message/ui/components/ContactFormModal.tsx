'use client';

import { Modal, ModalBox, ModalCloseButton } from '@arckit/daisyui/primitives-client';
import { useId } from 'react';
import { ExternalLink } from '@/libraries/ui/primitives';
import { ContactForm } from '../forms/ContactForm';

type ContactFormModalProps = {
  open: boolean;
  onClose: () => void;
};

const IntroductionDuContact = ({ titleId }: { titleId: string }) => (
  <>
    <h2 id={titleId} className='text-2xl font-bold mb-2'>
      Vous avez une question ou besoin d'aide ?
    </h2>
    <p className='text-sm mb-2'>
      Nous lisons tous les messages et nous nous engageons à vous répondre dans un délai maximum de 72 heures.
    </p>
    <p className='text-sm mb-2'>
      Avant de nous écrire, vous trouverez peut-être votre réponse dans{' '}
      <ExternalLink
        href='https://docs.numerique.gouv.fr/docs/a3fc0175-e136-4e23-8ef7-2fa9b5ef165e/'
        target='_blank'
        color='link-primary'
      >
        notre documentation
      </ExternalLink>
      .
    </p>
    <p className='text-sm mb-4'>
      Si vous souhaitez mettre à jour les informations de votre structure sur la COOP de la médiation numérique, une{' '}
      <ExternalLink href='https://www.loom.com/share/93ff67bcc11f4ae981921be6fe865df9' target='_blank' color='link-primary'>
        vidéo explicative
      </ExternalLink>{' '}
      est disponible.
    </p>
  </>
);

export const ContactFormModal = ({ open, onClose }: ContactFormModalProps) => {
  const titleId = useId();

  return (
    <Modal open={open} onClose={onClose} responsive aria-labelledby={open ? titleId : undefined}>
      <ModalBox size='max-w-2xl' fullWidth>
        <ModalCloseButton aria-label='Fermer' />
        <IntroductionDuContact titleId={titleId} />
        <ContactForm onClose={onClose} />
      </ModalBox>
    </Modal>
  );
};
