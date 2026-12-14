'use client';

import type { ButtonClass } from '@arckit/daisyui/primitives';
import * as RadixPopover from '@radix-ui/react-popover';
import type { ReactNode } from 'react';
import { cn } from '@/libraries/utils';

type PopoverProps = ButtonClass & {
  label: string;
  className?: string;
  contentClassName?: string;
  trigger: ReactNode;
  children: ReactNode;
  onClose?: () => void;
};

export const Popover = ({
  label,
  className,
  color,
  kind,
  behavior,
  scale,
  modifier,
  contentClassName = 'menu',
  trigger,
  children,
  onClose
}: PopoverProps) => (
  <RadixPopover.Root onOpenChange={(open) => open || onClose?.()}>
    <RadixPopover.Trigger className={cn('btn m-1', color, kind, behavior, scale, modifier, className)}>
      {trigger}
    </RadixPopover.Trigger>
    <RadixPopover.Portal>
      <RadixPopover.Content
        aria-label={label}
        className={cn('dropdown-content bg-base-100 rounded-box z-1 shadow-xl', contentClassName)}
      >
        {children}
      </RadixPopover.Content>
    </RadixPopover.Portal>
  </RadixPopover.Root>
);
