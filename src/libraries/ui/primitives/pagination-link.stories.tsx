import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PaginationLink } from './pagination-link';

const meta: Meta<typeof PaginationLink> = {
  title: 'Librairies/UI/Primitives/Lien de pagination',
  component: PaginationLink,
  args: { href: '/lieux?page=2', title: 'Page 2', children: '2', className: 'btn btn-ghost' }
};

export default meta;

type Story = StoryObj<typeof PaginationLink>;

export const ParDefaut: Story = { name: 'Par défaut' };
