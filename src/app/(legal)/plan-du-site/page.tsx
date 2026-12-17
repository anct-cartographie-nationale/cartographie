import type { Metadata } from 'next';
import { pageBuilder } from '@/configuration/nextjs';
import { planDuSite } from '@/features/navigation/abilities/consulter-le-plan-du-site/domain/plan-du-site';
import { PlanDuSitePage } from '@/features/navigation/abilities/consulter-le-plan-du-site/ui/pages/PlanDuSitePage';
import { PAGES_DU_SITE } from '@/generated/plan-du-site';
import { departements, regions } from '@/libraries/collectivites';

export const metadata: Metadata = {
  title: 'Plan du site | Cartographie Nationale',
  description: "Toutes les pages de la Cartographie Nationale des lieux d'inclusion numérique, par région et par département."
};

export default pageBuilder().render(async () => (
  <PlanDuSitePage rubriques={planDuSite({ pages: PAGES_DU_SITE, regions, departements })} />
));
