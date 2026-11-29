import { MetadataRoute } from 'next';
import { PUBLIC_PATHS, SITE_URL } from '@/utils/site/constants';

/** Cached so the sitemap is prerendered once at build time instead of on every request. */
async function getLastModified() {
  'use cache';
  return new Date();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = await getLastModified();
  return PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}`, lastModified }));
}
