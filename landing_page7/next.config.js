/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Allows a production build to run alongside a live dev server without
  // sharing (and corrupting) the same .next cache.
  distDir: process.env.NEXT_DIST_DIR || '.next',
};

module.exports = nextConfig;
