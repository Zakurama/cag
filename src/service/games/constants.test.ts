import { describe, expect, it } from 'vitest';
import { SECONDS_PER_DAY, SECONDS_PER_WEEK } from '@/utils/time/constants';
import { CATALOGUE_CACHE_LIFE } from './constants';

describe('catalogue cache lifetime', () => {
  it("keeps a browser's copy no longer than Next's 30 s minimum, so availability stays current", () => {
    expect(CATALOGUE_CACHE_LIFE.stale).toBe(30);
  });

  it('refreshes the server copy daily, as a safety net behind the Payload hooks', () => {
    expect(CATALOGUE_CACHE_LIFE.revalidate).toBe(SECONDS_PER_DAY);
    expect(CATALOGUE_CACHE_LIFE.expire).toBe(SECONDS_PER_WEEK);
  });
});
