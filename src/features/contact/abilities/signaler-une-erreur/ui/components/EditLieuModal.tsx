'use client';

import { Button } from '@arckit/daisyui/primitives';
import { Modal, ModalBox, ModalCloseButton } from '@arckit/daisyui/primitives-client';
import { type ReactNode, useId, useState } from 'react';
import { RiEditLine } from 'react-icons/ri';

type EditLieuModalProps = {
  children: (modal: { titleId: string; close: () => void }) => ReactNode;
  onClose?: () => void;
};

export const EditLieuModal = ({ children, onClose }: EditLieuModalProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();

  const close = () => {
    setIsOpen(false);
    onClose?.();
  };

  return (
    <>
      <Button kind='btn-outline' color='btn-primary' onClick={() => setIsOpen(true)}>
        <RiEditLine aria-hidden={true} />
        Modifier les informations de ce lieu
      </Button>
      <Modal open={isOpen} onClose={close} responsive aria-labelledby={isOpen ? titleId : undefined}>
        <ModalBox size='max-w-3xl' fullWidth>
          <ModalCloseButton aria-label='Fermer' />
          {isOpen && children({ titleId, close })}
        </ModalBox>
      </Modal>
    </>
  );
};
