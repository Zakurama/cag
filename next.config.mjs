import { withPayload } from '@payloadcms/next/withPayload';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Pages prerender a static shell; data is cached with 'use cache' (see service/data.ts)
  cacheComponents: true,
  // Off until Payload supports it: with it on, every admin page logs a `new Date()` prerender
  // error from Payload's session check. Re-check when upgrading Payload (docs/standards/nextjs.md)
  partialPrefetching: false,
  // outputFileTracingIncludes: {
  //   '/admin/**': ['./node_modules/@libsql/**/*'],
  // },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
