import type { FC } from 'react';

type MessageProps = { children: string; className?: string };

export const MessageDeChargement: FC<Omit<MessageProps, 'children'>> = ({ className }) => (
  <p role='status' className={className}>
    Chargement...
  </p>
);

export const MessageDErreur: FC<MessageProps> = ({ children, className }) => (
  <p role='alert' className={className}>
    {children}
  </p>
);
