import { z } from 'zod';
import { Courriel } from '../../../domain/courriel';
import { STATUTS, TYPES_DE_DEMANDE } from '../domain/demande-de-contact';

export const envoyerUnMessageValidation = z.object({
  prenom: z.string().min(1, 'Le champ prénom est obligatoire'),
  nom: z.string().min(1, 'Le champ nom est obligatoire'),
  email: Courriel.schema,
  statut: z.enum(STATUTS, 'Le champ statut est obligatoire'),
  pageUrl: z.union([z.url('URL invalide'), z.literal('')]),
  typeDemande: z.enum(TYPES_DE_DEMANDE, 'Le champ type de demande est obligatoire'),
  description: z.string()
});
