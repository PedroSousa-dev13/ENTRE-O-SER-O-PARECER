/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  output: 'export',
  distDir: process.env.NEXT_DIST_DIR || '.next',
};
module.exports = nextConfig;
