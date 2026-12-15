'use client';

import { ButtonLink } from '@arckit/daisyui/primitives';
import { contactMailtoHref } from '../presenters/contact-mailto.presenter';
import type { ContactActionProps } from './ContactAction.slot';

export const ContactAction = ({ children, className, ...buttonProps }: ContactActionProps) => (
  <ButtonLink href={contactMailtoHref()} className={className} {...buttonProps}>
    {children}
  </ButtonLink>
);
