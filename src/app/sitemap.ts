import { MetadataRoute } from 'next';
import { PUBLIC_PATHS, SITE_URL } from '@/utils/site/constants';

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}`, lastModified: new Date() }));
}
