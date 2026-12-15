import { z } from 'zod';
import { adresseEMailValidation } from '../../../action/adresse-e-mail.validation';
import { CodeDeTerritoire } from '../../../domain/code-de-territoire';
import { SORTIES, TERRITOIRES_ADMINISTRATIFS, VUES } from '../../../domain/integration-request';

const sortieSchema = z.enum(SORTIES);

const territoireSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.enum(TERRITOIRES_ADMINISTRATIFS),
    code: CodeDeTerritoire.schema,
    nom: z.string().min(1)
  }),
  z.object({
    type: z.literal('epci'),
    code: CodeDeTerritoire.schema,
    nom: z.string().min(1),
    nombreCommunes: z.number().int().positive()
  })
]);

const lienSchema = z.object({
  sortie: sortieSchema.extract(['lien', 'qr-code']),
  lien: z.url()
});

const iframeSchema = z.object({
  sortie: sortieSchema.extract(['iframe']),
  lien: z.url(),
  code: z.string()
});

const webComponentSchema = z.object({
  sortie: sortieSchema.extract(['web-component']),
  lien: z.url(),
  code: z.string(),
  personnalisation: z.object({
    titre: z.string(),
    logoUrl: z.string(),
    couleurPrincipale: z.string().optional()
  })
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
