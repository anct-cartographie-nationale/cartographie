import type { MetadataRoute } from 'next';
import { siteUrl } from '@/configuration/app/site-url';

const ROBOTS_D_ENTRAINEMENT = [
  'GPTBot',
  'ChatGPT-User',
  'Google-Extended',
  'CCBot',
  'anthropic-ai',
  'ClaudeBot',
  'Bytespider',
  'FacebookBot'
];

const robots = (): MetadataRoute.Robots => ({
  rules: [
    { userAgent: '*', allow: '/', disallow: ['/api/', '/*?*', '/*exporter*'] },
    { userAgent: 'bingbot', crawlDelay: 2 },
    ...ROBOTS_D_ENTRAINEMENT.map((userAgent) => ({ userAgent, disallow: '/' }))
  ],
  host: siteUrl,
  sitemap: new URL('/sitemap.xml', siteUrl).href
});

export default robots;
