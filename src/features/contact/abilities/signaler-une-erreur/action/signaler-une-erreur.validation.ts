import { z } from 'zod';
import { Courriel } from '../../../domain/courriel';
import { LienDuLieu } from '../domain/lien-du-lieu';
import { INFORMATIONS_INEXACTES } from '../domain/signalement';

const LONGUEUR_MAXIMALE_DU_NOM = 500;

const LONGUEUR_MAXIMALE_DE_LA_PRECISION = 5000;

export const signalerUneErreurValidation = z.object({
  lieuNom: z.string().min(1).max(LONGUEUR_MAXIMALE_DU_NOM),
  lieuUrl: LienDuLieu.schema,
  informations: z
    .array(z.enum(INFORMATIONS_INEXACTES))
    .min(1, 'Sélectionnez au moins une information inexacte')
    .max(INFORMATIONS_INEXACTES.length),
  precision: z.string().max(LONGUEUR_MAXIMALE_DE_LA_PRECISION, 'La précision ne doit pas dépasser 5 000 caractères'),
  email: z.union([Courriel.schema, z.literal('')], 'Adresse e-mail invalide. Exemple : nom@domaine.fr')
});
