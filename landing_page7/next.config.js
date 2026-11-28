/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  output: 'export',
  basePath: '/ENTRE-O-SER-O-PARECER',
  images: { unoptimized: true },
  distDir: process.env.NEXT_DIST_DIR || '.next',
};
module.exports = nextConfig;
