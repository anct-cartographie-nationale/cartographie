import { z } from 'zod';
import { SORTIES, VUES } from './integration-request';

export const emailSchema = z.email('Adresse e-mail invalide');

const sortieSchema = z.enum(SORTIES);

const territoireSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.enum(['region', 'departement', 'commune']),
    code: z.string().min(1),
    nom: z.string().min(1)
  }),
  z.object({
    type: z.literal('epci'),
    code: z.string().min(1),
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
  email: emailSchema,
  territoire: territoireSchema,
  vue: z.enum(VUES)
};

export const integrationRequestSchema = z.discriminatedUnion('sortie', [
  lienSchema.extend(demande),
  iframeSchema.extend(demande),
  webComponentSchema.extend(demande)
]);
