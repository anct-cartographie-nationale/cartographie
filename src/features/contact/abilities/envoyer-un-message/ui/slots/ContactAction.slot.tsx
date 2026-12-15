'use client';

import { Button } from '@arckit/daisyui/primitives';
import { useState } from 'react';
import type { ContactActionProps } from '@/shared/injection/keys/contact-action.key';
import { ContactFormModal } from '../components/ContactFormModal';

export const ContactAction = ({ children, className, ...buttonProps }: ContactActionProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)} className={className} {...buttonProps}>
        {children}
      </Button>
      {isOpen && <ContactFormModal open onClose={() => setIsOpen(false)} />}
    </>
  );
};
