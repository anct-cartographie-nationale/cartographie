'use client';

import { ButtonLink } from '@arckit/daisyui/primitives';
import type { ContactActionProps } from '@/shared/injection/keys/contact-action.key';
import { contactMailtoHref } from '../presenters/contact-mailto.presenter';

export const ContactAction = ({ children, className, ...buttonProps }: ContactActionProps) => (
  <ButtonLink href={contactMailtoHref()} className={className} {...buttonProps}>
    {children}
  </ButtonLink>
);
