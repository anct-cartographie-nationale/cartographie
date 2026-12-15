'use client';

import { ButtonLink } from '@arckit/daisyui/primitives';
import type { ContactActionProps } from '@/shared/injection/keys/contact-action.key';

const buildMailtoHref = (): string => {
  const subject = 'Demande de contact';
  return `mailto:carto@inclusion-numerique.anct.gouv.fr?subject=${encodeURIComponent(subject)}&body=`;
};

export const ContactAction = ({ children, className, ...buttonProps }: ContactActionProps) => (
  <ButtonLink href={buildMailtoHref()} className={className} {...buttonProps}>
    {children}
  </ButtonLink>
);
