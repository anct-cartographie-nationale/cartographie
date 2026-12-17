import { z } from 'zod';
import { Courriel } from '../../../domain/courriel';
import { STATUTS, TYPES_DE_DEMANDE } from '../domain/demande-de-contact';

const LONGUEUR_MAXIMALE_D_UN_NOM = 500;

const LONGUEUR_MAXIMALE_D_UN_LIEN = 5000;

const LONGUEUR_MAXIMALE_DE_LA_DESCRIPTION = 5000;

export const envoyerUnMessageValidation = z.object({
  prenom: z
    .string()
    .min(1, 'Le champ prénom est obligatoire')
    .max(LONGUEUR_MAXIMALE_D_UN_NOM, 'Le prénom ne doit pas dépasser 500 caractères'),
  nom: z
    .string()
    .min(1, 'Le champ nom est obligatoire')
    .max(LONGUEUR_MAXIMALE_D_UN_NOM, 'Le nom ne doit pas dépasser 500 caractères'),
  email: Courriel.schema,
  statut: z.enum(STATUTS, 'Le champ statut est obligatoire'),
  pageUrl: z.union([
    z
      .url('URL invalide. Exemple : https://cartographie.societenumerique.gouv.fr/lieux')
      .max(LONGUEUR_MAXIMALE_D_UN_LIEN, 'L’URL ne doit pas dépasser 5 000 caractères'),
    z.literal('')
  ]),
  typeDemande: z.enum(TYPES_DE_DEMANDE, 'Le champ type de demande est obligatoire'),
  description: z.string().max(LONGUEUR_MAXIMALE_DE_LA_DESCRIPTION, 'La description ne doit pas dépasser 5 000 caractères')
});
