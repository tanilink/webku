import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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
