import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'thesolevibe.com',
      },
    ],
  },
};

export default nextConfig;
