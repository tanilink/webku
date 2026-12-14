import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['better-sqlite3'],
  outputFileTracingExcludes: {
    '*': ['./node_modules/better-sqlite3/**', './ansor-dev.db*', './.wrangler/**'],
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: '/index.html',
        destination: '/id',
        permanent: true,
      },
      {
        source: '/novel/layar-retak.html',
        destination: '/id/journal/layar-retak',
        permanent: true,
      },
      {
        source: '/novel/Layaretak.html',
        destination: '/id/journal/layar-retak',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
