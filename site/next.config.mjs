import { fileURLToPath } from 'node:url';
/** @type {import('next').NextConfig} */
const config = {
  outputFileTracingRoot: fileURLToPath(new URL('../', import.meta.url)),
  output: 'export',
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { cpus: 4 },
  devIndicators: false,
};
export default config;
