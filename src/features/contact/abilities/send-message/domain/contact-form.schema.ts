import { z } from 'zod';

export const STATUTS = [
  "Structure d'inclusion numérique",
  'Médiateur numérique',
  'Conseiller numérique',
  'Coordinateur Conseiller numérique',
  'Usager',
  'Autre'
] as const;

export const TYPES_DEMANDE = [
  'Demander de mettre à jour une page',
  'Demander de supprimer une information',
  'Renseignements sur un lieu',
  'Bug'
] as const;

export const contactFormSchema = z.object({
  prenom: z.string().min(1, 'Le champ prénom est obligatoire'),
  nom: z.string().min(1, 'Le champ nom est obligatoire'),
  email: z.string().email('Adresse e-mail invalide'),
  statut: z.enum(STATUTS, 'Le champ statut est obligatoire'),
  pageUrl: z.union([z.url('URL invalide'), z.literal('')]),
  typeDemande: z.enum(TYPES_DEMANDE, 'Le champ type de demande est obligatoire'),
  description: z.string()
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

export type TypeDemande = ContactFormData['typeDemande'];
