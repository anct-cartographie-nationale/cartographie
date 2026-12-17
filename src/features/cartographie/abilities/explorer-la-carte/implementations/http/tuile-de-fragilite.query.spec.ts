import { createServer, type RequestListener, type Server } from 'node:http';
import { afterEach, describe, expect, it } from 'vitest';
import { tuileIndisponible } from '../../domain/errors';
import { lireLaTuileDeFragilite } from './tuile-de-fragilite.query';

const serveurs: Server[] = [];

const demarrer = (repondre: RequestListener): Promise<string> =>
  new Promise((resolve) => {
    const serveur = createServer(repondre);
    serveurs.push(serveur);
    serveur.listen(0, '127.0.0.1', () => {
      const adresse = serveur.address();
      resolve(typeof adresse === 'object' ? `http://127.0.0.1:${adresse?.port}` : '');
    });
  });

const TUILE = { maille: 'department', z: 6, x: 32, y: 23 } as const;

afterEach(() => {
  serveurs.splice(0).map((serveur) => {
    serveur.closeAllConnections();
    return serveur.close();
  });
});

describe('lireLaTuileDeFragilite', () => {
  it('lit la tuile demandée', async () => {
    const adresse = await demarrer((requete, reponse) => reponse.end(requete.url));

    const tuile = await lireLaTuileDeFragilite({ adresse, delaiEnMs: 1000 })(TUILE);

    expect(tuile instanceof ArrayBuffer && new TextDecoder().decode(tuile)).toBe(
      '/department/6/32/23?filters[]=no_thd_coverage_rate&filters[]=no_4g_coverage_rate&filters[]=poverty_rate&filters[]=older_65_rate&filters[]=nscol15p_rate&variation=all'
    );
  });

  it('lit une tuile vide', async () => {
    const adresse = await demarrer((_, reponse) => reponse.writeHead(204).end());

    expect(await lireLaTuileDeFragilite({ adresse, delaiEnMs: 1000 })(TUILE)).toEqual(new ArrayBuffer(0));
  });

  it.each([404, 500])('rend le statut %i du service au lieu de son contenu', async (statut) => {
    const adresse = await demarrer((_, reponse) => reponse.writeHead(statut).end('<html>'));

    expect(await lireLaTuileDeFragilite({ adresse, delaiEnMs: 1000 })(TUILE)).toEqual(tuileIndisponible(statut));
  });

  it('n’attend pas un service qui ne répond pas', async () => {
    const adresse = await demarrer(() => undefined);

    expect(await lireLaTuileDeFragilite({ adresse, delaiEnMs: 50 })(TUILE)).toEqual(tuileIndisponible('delai'));
  });

  it('signale un service injoignable', async () => {
    expect(await lireLaTuileDeFragilite({ adresse: 'http://127.0.0.1:1', delaiEnMs: 1000 })(TUILE)).toEqual(
      tuileIndisponible('reseau')
    );
  });
});
