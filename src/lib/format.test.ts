import type { IsoDate, IsoDateTime } from '@/types/common';

import { formatDayLabel, formatDuration, formatLongDate, formatTimeRange } from './format';

describe('format', () => {
  it('formats calendar dates in Asia/Kolkata', () => {
    expect(formatDayLabel('2026-12-08' as IsoDate)).toBe('Tue 8 Dec');
    expect(formatLongDate('2026-12-07' as IsoDate)).toBe('Mon, 7 Dec 2026');
  });

  it('formats a session range in IST regardless of the machine time zone', () => {
    // 11:30 UTC is 17:00 IST
    expect(formatTimeRange('2026-12-08T11:30:00.000Z' as IsoDateTime, 45)).toBe(
      '5:00 pm – 5:45 pm',
    );
  });

  it.each([
    [45, '45 min'],
    [60, '1 h'],
    [105, '1 h 45 min'],
    [240, '4 h'],
  ])('formats %i minutes as %s', (minutes, expected) => {
    expect(formatDuration(minutes)).toBe(expected);
  });
});
