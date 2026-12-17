'use client';

import { LoadingButton, type LoadingButtonProps } from '@arckit/daisyui/primitives';

type SubmitButtonProps = { pendingLabel: string } & Omit<LoadingButtonProps, 'type'>;

export const SubmitButton = ({ pendingLabel, isLoading, children, ...props }: SubmitButtonProps) => (
  <LoadingButton
    {...props}
    type='submit'
    isLoading={isLoading}
    aria-busy={isLoading}
    aria-label={isLoading ? pendingLabel : undefined}
  >
    <span key='contenu' className='contents'>
      {children}
    </span>
  </LoadingButton>
);
