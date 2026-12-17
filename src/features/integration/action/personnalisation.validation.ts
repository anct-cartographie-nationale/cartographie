import { z } from 'zod';

const LONGUEUR_MAXIMALE_DU_TITRE = 500;

const LONGUEUR_MAXIMALE_DE_L_ADRESSE_DU_LOGO = 2000;

const LONGUEUR_D_UNE_COULEUR = 7;

export const personnalisationValidation = z.object({
  titre: z.string().max(LONGUEUR_MAXIMALE_DU_TITRE, 'Le titre ne doit pas dépasser 500 caractères'),
  logoUrl: z.string().max(LONGUEUR_MAXIMALE_DE_L_ADRESSE_DU_LOGO, 'L’adresse du logo ne doit pas dépasser 2 000 caractères'),
  couleurPrincipale: z.string().max(LONGUEUR_D_UNE_COULEUR).optional()
});
