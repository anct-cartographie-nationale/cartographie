import { Link } from '@/libraries/ui/primitives';
import type { EntreeDuPlan, RubriqueDuPlan } from '../../domain/plan-du-site';
import { RUBRIQUES_DU_PLAN } from '../labels/rubriques-du-plan.labels';

const Entrees = ({ pages }: { pages: readonly EntreeDuPlan[] }) => (
  <ul className='list-disc pl-6'>
    {pages.map(({ chemin, titre, sousPages }) => (
      <li key={chemin}>
        <Link href={chemin} prefetch={false} color='link-primary' className='inline-block py-1'>
          {titre}
        </Link>
        {sousPages.length > 0 && <Entrees pages={sousPages} />}
      </li>
    ))}
  </ul>
);

export const PlanDuSitePage = ({ rubriques }: { rubriques: readonly RubriqueDuPlan[] }) => (
  <>
    <h1 className='text-base-title text-5xl font-bold my-16'>Plan du site</h1>
    {rubriques.map(({ rubrique, pages }) => (
      <section key={rubrique} className='mb-12'>
        <h2 className='text-base-title text-3xl font-bold mb-4'>{RUBRIQUES_DU_PLAN[rubrique]}</h2>
        <Entrees pages={pages} />
      </section>
    ))}
  </>
);
