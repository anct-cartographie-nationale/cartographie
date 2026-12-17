import { Pagination } from '@arckit/daisyui/blocks';
import { NextPageLink, PageLink, PreviousPageLink } from '@/libraries/ui/blocks';

type PaginationDesLieuxProps = {
  currentPage: number;
  itemsCount: number;
  pageSize: number;
  href: string;
  siblingCount?: number;
};

const NAVIGATION = { previous: PreviousPageLink, next: NextPageLink };

export const PaginationDesLieux = ({ currentPage, itemsCount, pageSize, href, siblingCount = 2 }: PaginationDesLieuxProps) => (
  <div className='@container text-center mt-10'>
    <Pagination
      className='flex-wrap justify-center @max-lg:hidden'
      currentPage={currentPage}
      itemsCount={itemsCount}
      pageSize={pageSize}
      siblingCount={siblingCount}
      href={href}
      nav={NAVIGATION}
    >
      {PageLink}
    </Pagination>
    <Pagination
      className='flex-wrap justify-center @lg:hidden [&_.btn]:min-w-7 [&_.btn]:px-1 [&>span]:mx-0 [&>span]:px-1'
      currentPage={currentPage}
      itemsCount={itemsCount}
      pageSize={pageSize}
      siblingCount={0}
      href={href}
      nav={NAVIGATION}
    >
      {PageLink}
    </Pagination>
  </div>
);
