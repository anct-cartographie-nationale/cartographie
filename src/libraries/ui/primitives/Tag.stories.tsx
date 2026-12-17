import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Tag } from './Tag';

const meta: Meta<typeof Tag> = {
  title: 'Librairies/UI/Primitives/Tag',
  component: Tag,
  args: { children: 'Aide aux démarches administratives' },
  decorators: [
    (Story) => (
      <p>
        <Story />
      </p>
    )
  ]
};

export default meta;

type Story = StoryObj<typeof Tag>;

export const ParDefaut: Story = { name: 'Par défaut' };

export const Primaire: Story = { name: 'Primaire', args: { color: 'badge-primary', kind: 'badge-soft' } };
