import { z } from 'zod';

export const emailSchema = z.email('Adresse e-mail invalide');

const sortieSchema = z.enum(['lien', 'qr-code', 'iframe', 'web-component']);

export type Sortie = z.infer<typeof sortieSchema>;

export const SORTIE_LABELS: Record<Sortie, string> = {
  lien: 'Lien',
  'qr-code': 'QR code',
  iframe: 'iframe',
  'web-component': 'Web component'
};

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

export type IntegrationUsage = z.infer<typeof lienSchema> | z.infer<typeof iframeSchema> | z.infer<typeof webComponentSchema>;

const demande = {
  email: emailSchema,
  territoire: territoireSchema,
  vue: z.enum(['filtree', 'centree'])
};

export const integrationRequestSchema = z.discriminatedUnion('sortie', [
  lienSchema.extend(demande),
  iframeSchema.extend(demande),
  webComponentSchema.extend(demande)
]);

export type IntegrationRequest = z.infer<typeof integrationRequestSchema>;

const SORTIE_SUBJECTS: Record<Sortie, string> = {
  lien: 'via un copier / coller',
  'qr-code': 'via le QR Code',
  iframe: 'via une intégration',
  'web-component': 'via une intégration'
};

export const integrationRequestSubject = ({ sortie, territoire }: Pick<IntegrationRequest, 'sortie' | 'territoire'>): string =>
  `[Cartographie] Nouvelle intégration de la cartographie ${SORTIE_SUBJECTS[sortie]} - ${territoire.nom}`;
