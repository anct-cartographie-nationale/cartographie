export type ClientEnv = {
  NEXT_PUBLIC_APP_NAME: string;
  NEXT_PUBLIC_BASE_PATH: string;
  NEXT_PUBLIC_SITE_URL?: string | undefined;
  NEXT_ASSET_PREFIX: string;
  NEXT_PUBLIC_MATOMO_URL?: string | undefined;
  NEXT_PUBLIC_MATOMO_SITE_ID?: string | undefined;
  NEXT_PUBLIC_SENTRY_DSN?: string | undefined;
  NEXT_PUBLIC_SENTRY_ENVIRONMENT?: string | undefined;
};

type VariablesDuClient = { [Nom in keyof ClientEnv]-?: string | undefined };

const ADRESSES: readonly (keyof ClientEnv)[] = ['NEXT_PUBLIC_SITE_URL', 'NEXT_PUBLIC_MATOMO_URL'];

const estUneAdresse = (valeur: string): boolean => {
  try {
    new URL(valeur);
    return true;
  } catch {
    return false;
  }
};

const adresseInvalide = (valeur: string | undefined): boolean => valeur !== undefined && !estUneAdresse(valeur);

const sansEspaces = (variables: VariablesDuClient): VariablesDuClient => ({
  ...variables,
  NEXT_PUBLIC_SITE_URL: variables.NEXT_PUBLIC_SITE_URL?.trim(),
  NEXT_PUBLIC_MATOMO_URL: variables.NEXT_PUBLIC_MATOMO_URL?.trim(),
  NEXT_PUBLIC_SENTRY_DSN: variables.NEXT_PUBLIC_SENTRY_DSN?.trim()
});

const erreurs = (variables: VariablesDuClient): string[] => [
  ...(variables.NEXT_PUBLIC_APP_NAME ? [] : ['NEXT_PUBLIC_APP_NAME must not be empty']),
  ...ADRESSES.filter((nom) => adresseInvalide(variables[nom])).map((nom) => `${nom} must be a URL`),
  ...(variables.NEXT_PUBLIC_SENTRY_DSN === '' || !adresseInvalide(variables.NEXT_PUBLIC_SENTRY_DSN)
    ? []
    : ['NEXT_PUBLIC_SENTRY_DSN must be a URL or empty'])
];

const renseignees = (variables: VariablesDuClient): Partial<VariablesDuClient> =>
  Object.fromEntries(Object.entries(variables).filter(([, valeur]) => valeur !== undefined));

export const lireClientEnv = (variablesLues: VariablesDuClient): ClientEnv => {
  const variables = sansEspaces(variablesLues);
  const invalides = erreurs(variables);
  if (invalides.length > 0) {
    throw new Error(`Variables d'environnement du client invalides : ${invalides.join(', ')}`);
  }
  return {
    ...renseignees(variables),
    NEXT_PUBLIC_APP_NAME: variables.NEXT_PUBLIC_APP_NAME ?? '',
    NEXT_PUBLIC_BASE_PATH: variables.NEXT_PUBLIC_BASE_PATH ?? '',
    NEXT_ASSET_PREFIX: variables.NEXT_ASSET_PREFIX ?? ''
  };
};

export const clientEnv: ClientEnv = lireClientEnv({
  NEXT_PUBLIC_APP_NAME: process.env['NEXT_PUBLIC_APP_NAME'],
  NEXT_PUBLIC_BASE_PATH: process.env['NEXT_PUBLIC_BASE_PATH'],
  NEXT_PUBLIC_SITE_URL: process.env['NEXT_PUBLIC_SITE_URL'],
  NEXT_ASSET_PREFIX: process.env['NEXT_ASSET_PREFIX'],
  NEXT_PUBLIC_MATOMO_URL: process.env['NEXT_PUBLIC_MATOMO_URL'],
  NEXT_PUBLIC_MATOMO_SITE_ID: process.env['NEXT_PUBLIC_MATOMO_SITE_ID'],
  NEXT_PUBLIC_SENTRY_DSN: process.env['NEXT_PUBLIC_SENTRY_DSN'],
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: process.env['NEXT_PUBLIC_SENTRY_ENVIRONMENT']
});
