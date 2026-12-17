import { z } from 'zod';

const LONGUEUR_MAXIMALE_DE_LA_SOURCE = 200;

const servicesEnum = z.enum([
  'Maîtrise des outils numériques du quotidien',
  'Utilisation sécurisée du numérique',
  'Parentalité et éducation avec le numérique',
  'Loisirs et créations numériques',
  'Compréhension du monde numérique',
  'Aide aux démarches administratives',
  'Insertion professionnelle via le numérique',
  'Accès internet et matériel informatique',
  'Acquisition de matériel informatique à prix solidaire'
]);

const publicsSpecifiquementAdressesEnum = z.enum(['Jeunes', 'Seniors', 'Étudiants', 'Familles et/ou enfants']);

const priseEnChargeSpecifiqueEnum = z.enum([
  'Surdité',
  'Handicaps moteurs',
  'Handicaps mentaux',
  'Illettrisme',
  'Surdité',
  'Langues étrangères',
  'Déficience visuelle'
]);

const fraisAChargeEnum = z.enum(['Gratuit']);

const priseRDVEnum = z.enum(['Prise de RDV en ligne']);

const dispositifProgrammesNationauxEnum = z.enum(['Conseillers numériques', 'France Services']);

const autresFormationsLabelsEnum = z.enum(['QPV', 'ZRR']);

const territoireTypeEnum = z.enum(['regions', 'departements', 'communes']);

const commaSeparatedEnumArray = <T extends z.ZodEnum<Readonly<Record<string, string>>>>(schema: T) =>
  z
    .string()
    .transform((val) =>
      val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    )
    .pipe(z.array(schema))
    .default([])
    .catch([])
    .meta({ description: `Valeurs séparées par des virgules parmi : ${schema.options.join(', ')}` });

const commaSeparatedStringArray = z
  .string()
  .transform((val) =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  )
  .default([])
  .catch([])
  .meta({ description: 'Codes des territoires séparés par des virgules' });

const optionalIsoDate = z
  .string()
  .datetime({ offset: true })
  .optional()
  .catch(undefined)
  .meta({ description: 'Date et heure ISO 8601 auxquelles les lieux sont ouverts' });

const optionalBoolean = z
  .enum(['true', 'false'])
  .transform((val) => val === 'true')
  .optional()
  .catch(undefined)
  .meta({ description: 'Lieux ouverts le samedi ou le dimanche' });

const optionalString = z
  .string()
  .trim()
  .min(1)
  .max(LONGUEUR_MAXIMALE_DE_LA_SOURCE)
  .optional()
  .catch(undefined)
  .meta({ description: 'Source de données des lieux' });

export const filtersSchema = z.object({
  services: commaSeparatedEnumArray(servicesEnum),
  publics_specifiquement_adresses: commaSeparatedEnumArray(publicsSpecifiquementAdressesEnum),
  prise_en_charge_specifique: commaSeparatedEnumArray(priseEnChargeSpecifiqueEnum),
  frais_a_charge: commaSeparatedEnumArray(fraisAChargeEnum),
  prise_rdv: commaSeparatedEnumArray(priseRDVEnum),
  dispositif_programmes_nationaux: commaSeparatedEnumArray(dispositifProgrammesNationauxEnum),
  autres_formations_labels: commaSeparatedEnumArray(autresFormationsLabelsEnum),
  territoire_type: territoireTypeEnum
    .optional()
    .catch(undefined)
    .meta({ description: 'Type des territoires listés dans territoires' }),
  territoires: commaSeparatedStringArray,
  ouvert_actuellement: optionalIsoDate,
  ouvert_le_week_end: optionalBoolean,
  source: optionalString
});

export type FiltersSchema = z.infer<typeof filtersSchema>;
