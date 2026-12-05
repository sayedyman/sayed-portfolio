import { MetadataRoute } from 'next';
import { SITE_URL } from '@/config/site';

// Paths no crawler may access, including AI crawlers. Every user-agent
// group below carries the same list: in robots.txt the most specific
// user-agent group wins, so an allow-only AI group would otherwise open
// these paths to that bot.
const DISALLOW = [
  '/sayed-admin',
  '/sayed-admin/*',
  '/api',
  '/api/*',
  '/cta-preview',
];

// AI crawlers (answer engines and the crawlers that feed them). Explicitly
// allowed on the same terms as every other crawler: the whole public site,
// except the paths in DISALLOW.
const AI_CRAWLERS = [
  'GPTBot',
  'ChatGPT-User',
  'OAI-SearchBot',
  'ClaudeBot',
  'Claude-Web',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Meta-ExternalAgent',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: AI_CRAWLERS,
        allow: '/',
        disallow: DISALLOW,
      },
      {
        userAgent: '*',
        allow: '/',
        disallow: DISALLOW,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
