const { options } = require('./.dependency-cruiser.cjs');

module.exports = {
  forbidden: [
    {
      name: 'web-component-sans-next-ni-serveur',
      severity: 'error',
      comment:
        "Le web component n'atteint, même indirectement et par un import de type, ni Next, ni Sentry, ni les mails, ni les journaux, ni l'environnement serveur",
      from: { path: '^src/web-components/index[.]ts$' },
      to: {
        path: [
          'node_modules/(?:next|@sentry/[^/]+|nodemailer|pino|react-email|sanitize-html|server-only)/',
          '^src/app/',
          '^src/env[.]server[.]ts$',
          '^src/libraries/(?:email|lieux-cache)/',
          '^src/.+[.]server[.]ts$',
          '^src/configuration/telemetry/.+/server[.]ts$',
          '^(?:node:)?(?:fs|path|crypto|child_process|net|tls)$'
        ],
        reachable: true
      }
    },
    {
      name: 'import-resolu-dans-le-web-component',
      severity: 'error',
      comment: 'Tout import du web component se résout vers un fichier ou un paquet existant',
      from: {},
      to: { couldNotResolve: true }
    }
  ],
  options: {
    ...options,
    enhancedResolveOptions: {
      ...options.enhancedResolveOptions,
      extensions: ['.wc.tsx', '.wc.ts', '.tsx', '.ts', '.d.ts', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs', '.json']
    }
  }
};
