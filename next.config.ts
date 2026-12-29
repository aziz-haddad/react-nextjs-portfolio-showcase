import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // E2E builds against the mock API in a separate folder so they never clobber the real `.next`.
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  images: {
    // Resource pictures (see `IMAGE_BASE_URL` in `src/utilities/string-utilities.ts`).
    remotePatterns: [
      new URL(
        'https://raw.githubusercontent.com/breatheco-de/swapi-images/master/public/images/**'
      ),
    ],
  },
  turbopack: {
    rules: {
      // `import Logo from './logo.svg?react'` → React component (same convention as vite-plugin-svgr,
      // which Vitest uses), while plain `.svg` imports keep Next's default static-asset behaviour.
      '*.svg': {
        condition: { query: '?react' },
        loaders: [
          {
            loader: '@svgr/webpack',
            options: {
              svgoConfig: {
                plugins: [
                  // svgo 3 strips viewBox by default, which crops SVGs rendered at a custom size.
                  { name: 'preset-default', params: { overrides: { removeViewBox: false } } },
                  // Several icons share ids like "Layer_1"; prefix them to keep the DOM valid.
                  'prefixIds',
                ],
              },
            },
          },
        ],
        as: '*.js',
      },
    },
  },
};

export default nextConfig;
