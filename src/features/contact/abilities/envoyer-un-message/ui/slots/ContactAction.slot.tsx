'use client';

import { Button, type ButtonClass } from '@arckit/daisyui/primitives';
import { lazy, type ReactNode, Suspense, useState } from 'react';

const ContactFormModal = lazy(() =>
  import('../components/ContactFormModal').then(({ ContactFormModal }) => ({ default: ContactFormModal }))
);

export type ContactActionProps = ButtonClass & {
  children: ReactNode;
  className?: string;
};

export const ContactAction = ({ children, className, ...buttonProps }: ContactActionProps) => {
  const [isOpen, setIsOpen] = useState<boolean>();

  return (
    <>
      <Button onClick={() => setIsOpen(true)} className={className} {...buttonProps}>
        {children}
      </Button>
      {isOpen !== undefined && (
        <Suspense>
          <ContactFormModal open={isOpen} onClose={() => setIsOpen(false)} />
        </Suspense>
      )}
    </>
  );
};
