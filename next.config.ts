import createMDX from '@next/mdx';
import { withSentryConfig } from '@sentry/nextjs/config';
import type { NextConfig } from 'next';
import { contentSecurityPolicy } from './src/configuration/nextjs/content-security-policy';

const couverture = Boolean(process.env['COUVERTURE_V8']);

const sentryAuthToken = process.env['SENTRY_AUTH_TOKEN'];

const PAGES = '/((?!api/|_next/).*)';

const MODE_IFRAME = { type: 'query', key: 'integration', value: 'iframe' } as const;

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  productionBrowserSourceMaps: couverture || Boolean(sentryAuthToken),
  experimental: { turbopackMinify: !couverture, turbopackScopeHoisting: !couverture },
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  basePath: process.env.NEXT_PUBLIC_BASE_PATH,
  assetPrefix: process.env.NEXT_ASSET_PREFIX,
  headers() {
    const assetPrefix = process.env.NEXT_ASSET_PREFIX;
    const services = {
      assetPrefix,
      matomoUrl: process.env['NEXT_PUBLIC_MATOMO_URL'],
      sentryDsn: process.env['NEXT_PUBLIC_SENTRY_DSN'],
      sentryEnvironment: process.env['NEXT_PUBLIC_SENTRY_ENVIRONMENT']
    };
    return Promise.resolve([
      ...(assetPrefix ? [{ source: '/:path*', headers: [{ key: 'Link', value: `<${assetPrefix}>; rel=preconnect` }] }] : []),
      ...(process.env['ROBOTS_NOINDEX'] === 'true'
        ? [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }]
        : []),
      { source: PAGES, missing: [MODE_IFRAME], headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      ...(process.env['NODE_ENV'] === 'production'
        ? [
            {
              source: PAGES,
              missing: [MODE_IFRAME],
              headers: [{ key: 'Content-Security-Policy-Report-Only', value: contentSecurityPolicy(services) }]
            },
            {
              source: PAGES,
              has: [MODE_IFRAME],
              headers: [
                {
                  key: 'Content-Security-Policy-Report-Only',
                  value: contentSecurityPolicy({ ...services, integrable: true })
                }
              ]
            }
          ]
        : []),
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type' }
        ]
      }
    ]);
  },
  redirects() {
    return Promise.resolve([
      { source: '/cartographie', destination: '/', permanent: true },
      { source: '/cartographie/regions', destination: '/', permanent: true },
      { source: '/cartographie/departements', destination: '/', permanent: true },
      { source: '/orientation/:path*', destination: '/', permanent: true },
      { source: '/coordinateurs/:path*', destination: '/', permanent: true },
      { source: '/presentation', destination: 'https://inclusion-numerique.anct.gouv.fr/', permanent: true }
    ]);
  }
};

const withMDX = createMDX({
  extension: /\.mdx?$/
});

const config = withMDX(nextConfig);

const sentryOrg = process.env['SENTRY_ORG'];
const sentryProject = process.env['SENTRY_PROJECT'];

export default sentryAuthToken
  ? withSentryConfig(config, {
      authToken: sentryAuthToken,
      silent: !process.env['CI'],
      widenClientFileUpload: true,
      webpack: { treeshake: { removeDebugLogging: true } },
      reactComponentAnnotation: { enabled: true },
      sourcemaps: { deleteSourcemapsAfterUpload: true },
      ...(sentryOrg ? { org: sentryOrg } : {}),
      ...(sentryProject ? { project: sentryProject } : {})
    })
  : config;
