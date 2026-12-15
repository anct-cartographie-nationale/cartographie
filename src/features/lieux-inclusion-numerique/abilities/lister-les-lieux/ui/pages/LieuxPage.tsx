import { Pagination } from '@arckit/daisyui/blocks';
import type { Paginated } from '@arckit/resultset';
import type { ReactNode } from 'react';
import { RiRoadMapLine } from 'react-icons/ri';
import type { LieuListItem } from '@/libraries/inclusion-numerique-api/types';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { Breadcrumbs } from '@/libraries/ui/blocks/Breadcrumbs';
import { NextPageLink, PageLink, PreviousPageLink } from '@/libraries/ui/blocks/pagination-links';
import { SkipLinksPortal } from '@/libraries/ui/blocks/skip-links/SkipLinksPortal';
import { contentId } from '@/libraries/ui/blocks/skip-links/skip-links';
import { InternalButtonLink } from '@/libraries/ui/primitives/InternalButtonLink';
import { ExportLieux } from '../components/ExportLieux';
import { LieuxCount } from '../components/LieuxCount';
import { LieuxList } from '../components/LieuxList';

type LieuxPageProps = {
  breadcrumbsItems?: { label: string; href?: string }[];
  mapHref: string;
  exportHref: string;
  paginated: Paginated<LieuListItem>;
  searchParams: URLSearchParams;
  maintenant: Date;
};

export const LieuxPage = ({
  breadcrumbsItems = [],
  mapHref,
  exportHref,
  paginated: { items, totalItems, currentPage, pageSize },
  searchParams,
  maintenant
}: LieuxPageProps): ReactNode => (
  <>
    <SkipLinksPortal />
    <main id={contentId} className='container mx-auto px-4'>
      <div className='py-6 flex justify-between align-center gap-4'>
        <Breadcrumbs items={breadcrumbsItems} className='flex-1 min-w-0' />
        <InternalButtonLink color='btn-primary' href={mapHref} className='ml-auto'>
          <RiRoadMapLine aria-hidden={true} />
          Afficher la carte
        </InternalButtonLink>
      </div>
      <div className='flex justify-between items-center gap-2 mb-4'>
        <LieuxCount totalLieux={totalItems} />
        <ExportLieux lieuxCount={totalItems} href={exportHref} />
      </div>
      <LieuxList
        searchParams={searchParams}
        maintenant={maintenant}
        lieux={items}
        size='lg'
        className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2'
      />
      <div className='text-center mt-10'>
        <Pagination
          currentPage={currentPage}
          itemsCount={totalItems}
          pageSize={pageSize}
          href={hrefWithSearchParams()(searchParams)}
          nav={{ previous: PreviousPageLink, next: NextPageLink }}
        >
          {PageLink}
        </Pagination>
      </div>
    </main>
  </>
);
