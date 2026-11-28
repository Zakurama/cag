import { format } from 'date-fns';
import { describe, expect, it } from 'vitest';
import { DATE_FORMAT, DATE_TIME_FORMAT } from './constants';

// 28 November 2026, 15:09 local time
const afternoon = new Date(2026, 10, 28, 15, 9);

describe('admin date formats', () => {
  it('shows dates as day/month/year', () => {
    expect(format(afternoon, DATE_FORMAT)).toBe('28/11/2026');
  });

  it('shows date-times with the month and a 24-hour clock', () => {
    expect(format(afternoon, DATE_TIME_FORMAT)).toBe('28/11/2026 15:09');
  });
});
