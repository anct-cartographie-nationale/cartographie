import type { MetadataRoute } from 'next';
import { siteUrl } from '@/configuration/app/site-url';
import { cheminsAReferencer, planDuSite } from '@/features/navigation/abilities/consulter-le-plan-du-site/domain/plan-du-site';
import { PAGES_DU_SITE } from '@/generated/plan-du-site';
import { departements, regions } from '@/libraries/collectivites';

const sitemap = (): MetadataRoute.Sitemap =>
  cheminsAReferencer(planDuSite({ pages: PAGES_DU_SITE, regions, departements })).map((chemin) => ({
    url: new URL(chemin, siteUrl).href
  }));

export default sitemap;
