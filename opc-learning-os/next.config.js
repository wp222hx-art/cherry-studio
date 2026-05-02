/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: false,
  experimental: { serverComponentsExternalPackages: ['better-sqlite3'] },
  webpack: (config) => {
    config.externals = [...(config.externals || []), 'better-sqlite3'];
    return config;
  }
};
