import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/favicon.ico',
        destination: '/bad-timing-logo.svg',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
