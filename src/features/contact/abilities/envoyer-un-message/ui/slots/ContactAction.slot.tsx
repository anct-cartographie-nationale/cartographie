'use client';

import { Button, type ButtonClass } from '@arckit/daisyui/primitives';
import { lazy, type ReactNode, Suspense, useState } from 'react';
import { signalerUnChargementImpossible } from '@/configuration/telemetry/error-reporter/signaler-un-chargement-impossible';
import { chargementAvecRepli } from '@/libraries/utils';
import { ContactIndisponible } from '../components/ContactIndisponible';

const ContactFormModal = lazy(
  chargementAvecRepli(
    () => import('../components/ContactFormModal').then(({ ContactFormModal }) => ContactFormModal),
    ContactIndisponible,
    signalerUnChargementImpossible
  )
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
