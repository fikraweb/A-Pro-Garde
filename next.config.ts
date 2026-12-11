import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: '(?:aprogarde\\.com|a-pro-garde\\.fikraweb00\\.workers\\.dev)' }],
        destination: 'https://www.aprogarde.com/:path*',
        permanent: true,
      },
      { source: '/fr/:path*', destination: '/:path*', permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: '/', destination: '/fr' },
      { source: '/:section(a-propos|admin|confidentialite|contact|demande-de-devis|mentions-legales|realisations|recrutement|services)/:path*',
        destination: '/fr/:section/:path*' },
    ];
  },
  async headers() {
    return [
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'DENY' },
      ] },
      { source: '/:locale(ar)?/admin/:path*', headers: [
        { key: 'Cache-Control', value: 'private, no-store' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      ] },
    ];
  },
};
export default config;
