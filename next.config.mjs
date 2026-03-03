/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true
  },
  eslint: {
    ignoreDuringBuilds: true
  },
  // Service worker is compiled separately via build:sw script
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384]
  },
  // Ensure NEXT_PUBLIC_API_BASE_URL is defined during build
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2
  },
  experimental: {
    // Optional: enable scroll restoration for better UX in CSR
    scrollRestoration: true
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination:
          process.env.NODE_ENV === 'development'
            ? 'http://127.0.0.1:8081/seesaw-api/api/:path*'
            : 'https://www.seesaw.me.kr/seesaw-api/api/:path*'
      }
    ];
  }
};

// Vercel build check for environment variables
if (process.env.VERCEL && !process.env.NEXT_PUBLIC_API_BASE_URL) {
  console.warn(
    'WARNING: NEXT_PUBLIC_API_BASE_URL is not defined. Client-side fetching may fail.'
  );
}

export default nextConfig;
