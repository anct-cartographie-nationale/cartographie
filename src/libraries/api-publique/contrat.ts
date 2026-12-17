import { z } from 'zod';
import { createDocument, type ZodOpenApiOperationObject, type ZodOpenApiResponsesObject } from 'zod-openapi';
import { filtersSchema } from '@/libraries/inclusion-numerique-api/filters/filters.schema';
import type { MediateursRouteResponse } from '@/libraries/inclusion-numerique-api/routes/mediateurs';
import type { LieuDetails, LieuListItem } from '@/libraries/inclusion-numerique-api/types';
import { listeAutour, listeLocale, listeNationale, morceauDeCarte, rechercheParNom } from './parametres';

const localisation = z.object({ latitude: z.number(), longitude: z.number() });

const region = z
  .object({
    code: z.string(),
    nom: z.string(),
    slug: z.string(),
    zoom: z.number(),
    localisation,
    departements: z.array(z.string()),
    nombreLieux: z.number().int()
  })
  .meta({ id: 'Region' });

const departement = z
  .object({
    code: z.string(),
    nom: z.string(),
    slug: z.string(),
    zoom: z.number(),
    localisation,
    nombreLieux: z.number().int()
  })
  .meta({ id: 'Departement' });

const lieuListItem = z
  .object({
    id: z.string(),
    region: z.string(),
    departement: z.string(),
    nom: z.string(),
    adresse: z.object({
      numero_voie: z.string().exactOptional(),
      repetition: z.string().exactOptional(),
      nom_voie: z.string(),
      commune: z.string(),
      code_postal: z.string(),
      code_insee: z.string()
    }),
    telephone: z.string().exactOptional(),
    distance: z.string().exactOptional(),
    horaires: z.string().exactOptional(),
    isByAppointment: z.boolean().exactOptional(),
    isFranceServices: z.boolean().exactOptional(),
    isConum: z.boolean().exactOptional()
  })
  .meta({ id: 'LieuListItem' }) satisfies z.ZodType<LieuListItem>;

const lieuDetails = z
  .object({
    id: z.string(),
    nom: z.string(),
    osmOpeningHours: z.string().exactOptional(),
    fuseauHoraire: z
      .string()
      .meta({ description: 'Fuseau horaire IANA du lieu, dans lequel s’entendent ses horaires', example: 'Europe/Paris' }),
    isFranceServices: z.boolean().exactOptional(),
    isConum: z.boolean().exactOptional(),
    latitude: z.number().exactOptional(),
    longitude: z.number().exactOptional(),
    adresse: z.string(),
    region: z.string(),
    departement: z.string(),
    siteInternet: z.string().exactOptional(),
    accessibilite: z.string().exactOptional(),
    telephone: z.string().exactOptional(),
    courriel: z.string().exactOptional(),
    priseRDV: z.string().exactOptional(),
    description: z.string().exactOptional(),
    labels: z.array(z.string()),
    source: z.string(),
    dateMaj: z.string(),
    services: z.object({
      competences: z.array(z.string()),
      cultureNumerique: z.array(z.string()),
      materielInformatique: z.array(z.string())
    }),
    typesAccompagnement: z.array(z.string()),
    publicsSpecifiques: z.array(z.string()),
    prisesEnChargeSpecifiques: z.array(z.string()),
    fraisACharge: z.array(z.string()),
    modalitesAcces: z.array(z.string()),
    mediateurs: z.array(
      z.object({
        nom: z.string(),
        labels: z.array(z.string()).exactOptional(),
        email: z.string().exactOptional()
      })
    )
  })
  .meta({ id: 'LieuDetails' }) satisfies z.ZodType<LieuDetails>;

const pageDeLieux = z.object({ lieux: z.array(lieuListItem), totalLieux: z.number().int() }).meta({ id: 'PageDeLieux' });

const totalLieux = z.object({ totalLieux: z.number().int() }).meta({ id: 'TotalLieux' });

const positionDeLieu = z.object({
  id: z.string(),
  nom: z.string(),
  latitude: z.number().exactOptional(),
  longitude: z.number().exactOptional()
});

const lieuTrouve = positionDeLieu.extend({ adresse: lieuListItem.shape.adresse });

const mediateurs = z.array(
  z.object({
    prenom: z.string(),
    nom: z.string(),
    lieux: z.array(
      z.object({
        id: z.string(),
        nom: z.string(),
        pivot: z.string(),
        adresse: z.string(),
        commune: z.string(),
        latitude: z.number().exactOptional(),
        longitude: z.number().exactOptional(),
        code_insee: z.string(),
        code_postal: z.string(),
        complement_adresse: z.string().exactOptional()
      })
    )
  })
) satisfies z.ZodType<MediateursRouteResponse>;

const erreur = z.object({ error: z.string() }).meta({ id: 'Erreur' });

const json = (description: string, schema: z.ZodType) => ({
  description,
  content: { 'application/json': { schema } }
});

const parametresInvalides = { '422': json('Paramètres de recherche invalides', erreur) };

const introuvable = { '404': json('Ressource introuvable', erreur) };

const erreurInterne = { '500': { description: 'Erreur interne du serveur' } };

const csv = {
  '200': {
    description: 'Lieux au format CSV du schéma de données des lieux de médiation numérique',
    content: { 'text/csv': { schema: z.string() } }
  }
};

type Operation = {
  id: string;
  tag: string;
  resume: string;
  description: string;
  parametres?: ZodOpenApiOperationObject['requestParams'];
  reponses: ZodOpenApiResponsesObject;
};

const lecture = ({ id, tag, resume, description, parametres, reponses }: Operation): { get: ZodOpenApiOperationObject } => ({
  get: {
    operationId: id,
    tags: [tag],
    summary: resume,
    description,
    ...(parametres ? { requestParams: parametres } : {}),
    responses: { ...reponses, ...erreurInterne }
  }
});

const slugDeRegion = z.string().meta({ description: 'Slug de la région', example: 'bretagne' });

const slugDeDepartement = z.string().meta({ description: 'Slug du département', example: 'finistere' });

const FILTRES = 'Les filtres réduisent les lieux pris en compte.';

const PAGINATION = 'Les lieux sont paginés et filtrables.';

export const contrat = createDocument({
  openapi: '3.1.0',
  info: {
    title: 'API de la Cartographie nationale des lieux d’inclusion numérique',
    version: '1.0.0',
    description:
      'API publique en lecture seule, ouverte en CORS, utilisée par le web component et par les sites qui intègrent la cartographie.',
    contact: {
      name: 'Équipe de la Cartographie nationale',
      url: 'https://cartographie.societenumerique.gouv.fr',
      email: 'carto@inclusion-numerique.anct.gouv.fr'
    },
    license: { name: 'MIT', url: 'https://github.com/anct-cartographie-nationale/cartographie/blob/main/LICENSE.md' }
  },
  servers: [{ url: 'https://cartographie.societenumerique.gouv.fr/api', description: 'Production' }],
  tags: [
    { name: 'Carte', description: 'Données des calques de la carte' },
    { name: 'Export', description: 'Export CSV des lieux' },
    { name: 'Lieux', description: 'Lieux d’inclusion numérique' },
    { name: 'Recherche', description: 'Recherche par nom' },
    { name: 'Statistiques', description: 'Nombre de lieux par territoire' }
  ],
  paths: {
    '/lieux': lecture({
      id: 'listerLesLieux',
      tag: 'Lieux',
      resume: 'Lieux de toute la France',
      description: `Lieux de toute la France. ${PAGINATION}`,
      parametres: { query: listeNationale },
      reponses: { '200': json('Une page de lieux', pageDeLieux), ...parametresInvalides }
    }),
    '/lieux/{id}': lecture({
      id: 'detaillerUnLieu',
      tag: 'Lieux',
      resume: 'Détail d’un lieu',
      description: 'Toutes les informations publiées sur un lieu.',
      parametres: { path: z.object({ id: z.string().meta({ description: 'Identifiant du lieu' }) }) },
      reponses: { '200': json('Le lieu', lieuDetails), ...introuvable }
    }),
    '/lieux/autour': lecture({
      id: 'listerLesLieuxAutour',
      tag: 'Lieux',
      resume: 'Lieux autour d’une position',
      description: `Lieux les plus proches d’une position, du plus proche au plus lointain. ${PAGINATION}`,
      parametres: { query: listeAutour },
      reponses: { '200': json('Une page de lieux', pageDeLieux), ...introuvable }
    }),
    '/lieux/region/{slug}': lecture({
      id: 'listerLesLieuxDUneRegion',
      tag: 'Lieux',
      resume: 'Lieux d’une région',
      description: `Lieux d’une région. ${PAGINATION}`,
      parametres: { path: z.object({ slug: slugDeRegion }), query: listeNationale },
      reponses: { '200': json('Une page de lieux', pageDeLieux), ...introuvable, ...parametresInvalides }
    }),
    '/lieux/departement/{code}': lecture({
      id: 'listerLesLieuxDUnDepartement',
      tag: 'Lieux',
      resume: 'Lieux d’un département',
      description: `Lieux d’un département. ${PAGINATION}`,
      parametres: {
        path: z.object({ code: z.string().meta({ description: 'Code du département', example: '29' }) }),
        query: listeLocale
      },
      reponses: { '200': json('Une page de lieux', pageDeLieux), ...introuvable, ...parametresInvalides }
    }),
    '/lieux/chunk': lecture({
      id: 'listerLesLieuxDUnMorceauDeCarte',
      tag: 'Carte',
      resume: 'Positions des lieux d’un morceau de carte',
      description: `Positions des lieux du morceau de carte qui contient le point donné. ${FILTRES}`,
      parametres: { query: morceauDeCarte },
      reponses: { '200': json('Positions des lieux du morceau', z.array(positionDeLieu)), ...parametresInvalides }
    }),
    '/lieux/search': lecture({
      id: 'rechercherDesLieux',
      tag: 'Recherche',
      resume: 'Recherche de lieux par nom',
      description: 'Dix premiers lieux dont le nom contient le texte cherché, sans tenir compte de la casse.',
      parametres: { query: rechercheParNom },
      reponses: { '200': json('Lieux trouvés', z.array(lieuTrouve)), ...parametresInvalides }
    }),
    '/lieux/exporter': lecture({
      id: 'exporterLesLieux',
      tag: 'Export',
      resume: 'Export des lieux de toute la France',
      description: `Lieux de toute la France au format CSV. ${FILTRES}`,
      parametres: { query: filtersSchema },
      reponses: { ...csv, ...parametresInvalides }
    }),
    '/{region}/lieux/exporter': lecture({
      id: 'exporterLesLieuxDUneRegion',
      tag: 'Export',
      resume: 'Export des lieux d’une région',
      description: `Lieux d’une région au format CSV. ${FILTRES}`,
      parametres: { path: z.object({ region: slugDeRegion }), query: filtersSchema },
      reponses: { ...csv, ...introuvable, ...parametresInvalides }
    }),
    '/{region}/{departement}/lieux/exporter': lecture({
      id: 'exporterLesLieuxDUnDepartement',
      tag: 'Export',
      resume: 'Export des lieux d’un département',
      description: `Lieux d’un département au format CSV. ${FILTRES}`,
      parametres: { path: z.object({ region: slugDeRegion, departement: slugDeDepartement }), query: filtersSchema },
      reponses: { ...csv, ...introuvable, ...parametresInvalides }
    }),
    '/stats': lecture({
      id: 'compterLesLieuxParTerritoire',
      tag: 'Statistiques',
      resume: 'Nombre de lieux par région et par département',
      description: `Toutes les régions et tous les départements, avec leur nombre de lieux. ${FILTRES}`,
      parametres: { query: filtersSchema },
      reponses: {
        '200': json(
          'Régions et départements avec leur nombre de lieux',
          z.object({ regions: z.array(region), departements: z.array(departement) })
        ),
        ...parametresInvalides
      }
    }),
    '/stats/total': lecture({
      id: 'compterLesLieux',
      tag: 'Statistiques',
      resume: 'Nombre de lieux en France',
      description: `Nombre de lieux de toute la France. ${FILTRES}`,
      parametres: { query: filtersSchema },
      reponses: { '200': json('Le nombre de lieux', totalLieux), ...parametresInvalides }
    }),
    '/stats/regions': lecture({
      id: 'compterLesLieuxParRegion',
      tag: 'Statistiques',
      resume: 'Nombre de lieux par région',
      description: `Toutes les régions, avec leur nombre de lieux. ${FILTRES}`,
      parametres: { query: filtersSchema },
      reponses: { '200': json('Régions avec leur nombre de lieux', z.array(region)), ...parametresInvalides }
    }),
    '/stats/regions/{slug}': lecture({
      id: 'compterLesLieuxDUneRegion',
      tag: 'Statistiques',
      resume: 'Nombre de lieux d’une région',
      description: `Nombre de lieux d’une région. ${FILTRES}`,
      parametres: { path: z.object({ slug: slugDeRegion }), query: filtersSchema },
      reponses: { '200': json('Le nombre de lieux de la région', totalLieux), ...introuvable, ...parametresInvalides }
    }),
    '/stats/departements': lecture({
      id: 'compterLesLieuxParDepartement',
      tag: 'Statistiques',
      resume: 'Nombre de lieux par département',
      description: `Tous les départements, avec leur nombre de lieux. ${FILTRES}`,
      parametres: { query: filtersSchema },
      reponses: { '200': json('Départements avec leur nombre de lieux', z.array(departement)), ...parametresInvalides }
    }),
    '/sources': lecture({
      id: 'listerLesSources',
      tag: 'Lieux',
      resume: 'Sources de données des lieux',
      description: 'Sources de données dont proviennent les lieux, utilisables dans le filtre source.',
      reponses: { '200': json('Les sources', z.object({ sources: z.array(z.string()) })) }
    }),
    '/mediateurs/search': lecture({
      id: 'rechercherDesMediateurs',
      tag: 'Recherche',
      resume: 'Recherche de médiateurs numériques par nom',
      description: 'Médiateurs numériques dont le nom contient le texte cherché, avec les lieux où ils interviennent.',
      parametres: { query: rechercheParNom },
      reponses: { '200': json('Médiateurs trouvés', mediateurs), ...parametresInvalides }
    }),
    '/fragilite-numerique/{maille}/{z}/{x}/{y}': lecture({
      id: 'tuileDeFragiliteNumerique',
      tag: 'Carte',
      resume: 'Tuile de l’indice de fragilité numérique',
      description: 'Tuile vectorielle de l’indice de fragilité numérique, relayée depuis fragilite-numerique.fr.',
      parametres: {
        path: z.object({
          maille: z.enum(['department', 'epci', 'city']).meta({ description: 'Maille géographique' }),
          z: z.string().meta({ description: 'Niveau de zoom' }),
          x: z.string().meta({ description: 'Colonne de la tuile' }),
          y: z.string().meta({ description: 'Ligne de la tuile' })
        })
      },
      reponses: {
        '200': {
          description: 'Tuile au format Mapbox Vector Tile',
          content: { 'application/vnd.mapbox-vector-tile': { schema: z.string().meta({ format: 'binary' }) } }
        },
        '404': { description: 'Tuile inconnue de fragilite-numerique.fr' },
        '502': { description: 'fragilite-numerique.fr est en erreur ou injoignable' },
        '504': { description: 'fragilite-numerique.fr ne répond pas' }
      }
    })
  }
});
