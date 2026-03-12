import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ['openweathermap.org'],
  },
  // Ensure we can use it on Vercel without issues
  output: 'standalone',
};

export default nextConfig;
