import { z } from 'zod';

export const INFORMATIONS_INEXACTES = [
  'Horaires d’ouverture',
  'Adresse',
  'Coordonnées (téléphone, e-mail, site internet)',
  'Services et types d’accompagnement proposés',
  'Le lieu est définitivement fermé',
  'Autre information'
] as const;

const LONGUEUR_MAXIMALE_DU_NOM = 500;

const LONGUEUR_MAXIMALE_DE_LA_PRECISION = 5000;

const isEmptyOrEmail = (value: string): boolean => value === '' || z.email().safeParse(value).success;

export const lieuErrorReportSchema = z.object({
  lieuNom: z.string().min(1).max(LONGUEUR_MAXIMALE_DU_NOM),
  lieuUrl: z.url({ protocol: /^https?$/ }),
  informations: z.array(z.enum(INFORMATIONS_INEXACTES)).min(1, 'Sélectionnez au moins une information inexacte'),
  precision: z.string().max(LONGUEUR_MAXIMALE_DE_LA_PRECISION, 'La précision ne doit pas dépasser 5 000 caractères'),
  email: z.string().refine(isEmptyOrEmail, 'Adresse e-mail invalide')
});

export type LieuErrorReport = z.infer<typeof lieuErrorReportSchema>;
