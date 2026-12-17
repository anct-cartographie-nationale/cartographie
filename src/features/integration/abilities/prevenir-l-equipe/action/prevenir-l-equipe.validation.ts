import { z } from 'zod';
import { adresseEMailValidation } from '../../../action/adresse-e-mail.validation';
import { personnalisationValidation } from '../../../action/personnalisation.validation';
import { CodeDeTerritoire } from '../../../domain/code-de-territoire';
import { SORTIES, TERRITOIRES_ADMINISTRATIFS, VUES } from '../../../domain/integration-request';

const LONGUEUR_MAXIMALE_D_UN_NOM = 500;

const LONGUEUR_MAXIMALE_DU_LIEN = 5000;

const LONGUEUR_MAXIMALE_DU_CODE = 20_000;

const sortieSchema = z.enum(SORTIES);

const territoireSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.enum(TERRITOIRES_ADMINISTRATIFS),
    code: CodeDeTerritoire.schema,
    nom: z.string().min(1).max(LONGUEUR_MAXIMALE_D_UN_NOM)
  }),
  z.object({
    type: z.literal('epci'),
    code: CodeDeTerritoire.schema,
    nom: z.string().min(1).max(LONGUEUR_MAXIMALE_D_UN_NOM),
    nombreCommunes: z.number().int().positive()
  })
]);

const lienSchema = z.object({
  sortie: sortieSchema.extract(['lien', 'qr-code']),
  lien: z.url().max(LONGUEUR_MAXIMALE_DU_LIEN)
});

const iframeSchema = z.object({
  sortie: sortieSchema.extract(['iframe']),
  lien: z.url().max(LONGUEUR_MAXIMALE_DU_LIEN),
  code: z.string().max(LONGUEUR_MAXIMALE_DU_CODE)
});

const webComponentSchema = z.object({
  sortie: sortieSchema.extract(['web-component']),
  lien: z.url().max(LONGUEUR_MAXIMALE_DU_LIEN),
  code: z.string().max(LONGUEUR_MAXIMALE_DU_CODE),
  personnalisation: personnalisationValidation
});

const demande = {
  email: adresseEMailValidation,
  territoire: territoireSchema,
  vue: z.enum(VUES)
};

export const prevenirLEquipeValidation = z.discriminatedUnion('sortie', [
  lienSchema.extend(demande),
  iframeSchema.extend(demande),
  webComponentSchema.extend(demande)
]);
