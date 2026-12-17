import { type TuileIndisponible, tuileIndisponible } from '../../domain/errors';

const INDICATEURS =
  '?filters[]=no_thd_coverage_rate&filters[]=no_4g_coverage_rate&filters[]=poverty_rate&filters[]=older_65_rate&filters[]=nscol15p_rate&variation=all';

type Tuile = { maille: string | undefined; z: string | undefined; x: string | undefined; y: string | undefined };

const aDepasseLeDelai = (erreur: unknown): boolean =>
  typeof erreur === 'object' && erreur !== null && 'name' in erreur && erreur.name === 'TimeoutError';

export const lireLaTuileDeFragilite =
  ({ adresse, delaiEnMs }: { adresse: string; delaiEnMs: number }) =>
  async ({ maille, z, x, y }: Tuile): Promise<ArrayBuffer | TuileIndisponible> => {
    try {
      const reponse = await fetch(`${adresse}/${maille}/${z}/${x}/${y}${INDICATEURS}`, {
        signal: AbortSignal.timeout(delaiEnMs)
      });
      return reponse.ok ? await reponse.arrayBuffer() : tuileIndisponible(reponse.status);
    } catch (erreur) {
      return tuileIndisponible(aDepasseLeDelai(erreur) ? 'delai' : 'reseau');
    }
  };
