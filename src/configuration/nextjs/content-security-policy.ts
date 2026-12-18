type Services = {
  assetPrefix?: string | undefined;
  matomoUrl?: string | undefined;
  sentryDsn?: string | undefined;
  sentryEnvironment?: string | undefined;
  integrable?: boolean | undefined;
};

const ADRESSES_ET_TUILES = [
  'https://data.geopf.fr',
  'https://openmaptiles.data.gouv.fr',
  'https://openmaptiles.geo.data.gouv.fr'
];

const IDENTIFIANT_DU_PROJET = /\/([^/]+)$/;

const origine = (url: string | undefined): string[] => (url && URL.canParse(url) ? [new URL(url).origin] : []);

const adresseDesRapports = ({ sentryDsn, sentryEnvironment }: Services): string[] => {
  if (!sentryDsn) {
    return [];
  }
  const { origin, pathname, username } = new URL(sentryDsn);
  const parametres = new URLSearchParams({
    sentry_key: username,
    ...(sentryEnvironment ? { sentry_environment: sentryEnvironment } : {})
  });
  return [`${origin}${pathname.replace(IDENTIFIANT_DU_PROJET, '/api/$1')}/security/?${parametres}`];
};

export const contentSecurityPolicy = (services: Services): string => {
  const fichiers = origine(services.assetPrefix);
  const matomo = origine(services.matomoUrl);
  const sentry = origine(services.sentryDsn);

  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", ...fichiers, ...matomo],
    'script-src-attr': ["'none'"],
    'style-src': ["'self'", "'unsafe-inline'", ...fichiers],
    'img-src': ["'self'", 'data:', 'blob:', ...fichiers, ...matomo],
    'font-src': ["'self'", ...fichiers],
    'connect-src': ["'self'", ...ADRESSES_ET_TUILES, ...fichiers, ...matomo, ...sentry],
    'worker-src': ["'self'", 'blob:', ...fichiers],
    'frame-src': ["'none'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': services.integrable ? [] : ["'self'"],
    'report-uri': adresseDesRapports(services)
  };

  return Object.entries(directives)
    .filter(([, sources]) => sources.length > 0)
    .map(([directive, sources]) => [directive, ...sources].join(' '))
    .join('; ');
};
