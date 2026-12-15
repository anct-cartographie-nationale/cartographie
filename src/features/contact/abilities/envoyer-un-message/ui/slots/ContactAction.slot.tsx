'use client';

import { Button, type ButtonClass } from '@arckit/daisyui/primitives';
import { type ReactNode, useState } from 'react';
import { ContactFormModal } from '../components/ContactFormModal';

export type ContactActionProps = ButtonClass & {
  children: ReactNode;
  className?: string;
};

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
