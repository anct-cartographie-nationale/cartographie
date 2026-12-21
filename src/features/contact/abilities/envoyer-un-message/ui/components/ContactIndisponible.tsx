'use client';

import { Modal, ModalBox, ModalCloseButton } from '@arckit/daisyui/primitives-client';

type ContactIndisponibleProps = {
  open: boolean;
  onClose: () => void;
};

export const ContactIndisponible = ({ open, onClose }: ContactIndisponibleProps) => (
  <Modal open={open} onClose={onClose} responsive aria-label='Contact'>
    <ModalBox size='max-w-2xl' fullWidth>
      <ModalCloseButton aria-label='Fermer' />
      <p role='alert' className='text-sm'>
        Le formulaire de contact n’a pas pu se charger. Rechargez la page pour réessayer.
      </p>
    </ModalBox>
  </Modal>
);
