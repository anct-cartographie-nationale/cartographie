import { Pagination } from '@arckit/daisyui/blocks';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NextPageLink, PageLink, PreviousPageLink } from './pagination-links';

const Pages = ({ currentPage }: { currentPage: number }) => (
  <div className='p-4 text-center'>
    <Pagination
      className='flex-wrap justify-center'
      currentPage={currentPage}
      itemsCount={120}
      pageSize={24}
      siblingCount={1}
      href='/lieux'
      nav={{ previous: PreviousPageLink, next: NextPageLink }}
    >
      {PageLink}
    </Pagination>
  </div>
);

const meta: Meta<typeof Pages> = {
  title: 'Librairies/UI/Blocs/Liens de pagination',
  component: Pages
};

export default meta;

type Story = StoryObj<typeof Pages>;

export const PremierePage: Story = { name: 'Première page', args: { currentPage: 1 } };

export const PageDuMilieu: Story = { name: 'Page du milieu', args: { currentPage: 3 } };

export const DernierePage: Story = { name: 'Dernière page', args: { currentPage: 5 } };
