/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['framer-motion', 'react-icons', 'gsap'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [320, 420, 768, 1024, 1200, 1440, 1920, 2560],
  },
  async redirects() {
    return [
      // Both dynamicenterprises.pk and www.dynamicenterprises.pk are wired
      // up in Vercel and serve identical content with no redirect between
      // them — only a <link rel="canonical"> to the www version. A 301 here
      // consolidates that to one URL per page, the standard fix for
      // apex/www duplicate-content ambiguity (SITE.url is the www form).
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'dynamicenterprises.pk' }],
        destination: 'https://www.dynamicenterprises.pk/:path*',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
