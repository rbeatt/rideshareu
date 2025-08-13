import * as dotenv from 'dotenv';
import type { NextConfig } from 'next';
import { join } from 'path';

const isStandaloneBuild = process.env.NEXT_PUBLIC_BUILD_STANDALONE === 'true';
const backendURL = process.env.NEXT_PUBLIC_BACKEND_URL;

if (!isStandaloneBuild) {
  dotenv.config({ path: join(__dirname, '../../.env') });
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ipfzajhwslpknazwrtlm.supabase.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  output: isStandaloneBuild ? 'standalone' : undefined,
  outputFileTracingRoot: isStandaloneBuild
    ? join(__dirname, '../../')
    : undefined,
  env: {
    BACKEND_URL: backendURL,
  },
};

export default nextConfig;
