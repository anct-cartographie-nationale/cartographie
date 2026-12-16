'use client';

import { Content, List, Root, Trigger } from '@radix-ui/react-tabs';
import type { ReactNode } from 'react';
import { cn } from '@/libraries/utils';

type TabsProps<TValue extends string> = {
  label: string;
  value: TValue;
  onChange: (value: TValue) => void;
  tabs: { value: TValue; label: string; content: ReactNode }[];
};

export const Tabs = <TValue extends string>({ label, value, onChange, tabs }: TabsProps<TValue>) => {
  const choose = (chosen: string) => {
    const tab = tabs.find((candidate) => candidate.value === chosen);
    if (tab) {
      onChange(tab.value);
    }
  };

  return (
    <Root value={value} onValueChange={choose} className='flex flex-col gap-4'>
      <List aria-label={label} className='tabs tabs-box w-fit'>
        {tabs.map((tab) => (
          <Trigger key={tab.value} value={tab.value} className={cn('btn tab', tab.value === value && 'tab-active')}>
            {tab.label}
          </Trigger>
        ))}
      </List>
      {tabs.map((tab) => (
        <Content key={tab.value} value={tab.value} className={cn(tab.value === value && 'flex flex-col gap-4')}>
          {tab.content}
        </Content>
      ))}
    </Root>
  );
};
