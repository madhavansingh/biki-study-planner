import { toIsoDate } from './calendarDate';
import { addMinutes, istDateOf, istDateTime, istMidnightMs, minutesBetween } from './istTime';

describe('istTime', () => {
  it('builds IST instants with an explicit +05:30 offset', () => {
    expect(istDateTime(toIsoDate('2026-12-08'), '17:00')).toBe('2026-12-08T17:00:00+05:30');
  });

  it('adds minutes and keeps the IST offset, crossing midnight correctly', () => {
    const start = istDateTime(toIsoDate('2026-12-08'), '23:30');
    expect(addMinutes(start, 45)).toBe('2026-12-09T00:15:00+05:30');
  });

  it('reads the IST calendar day of any instant, including UTC ones', () => {
    expect(istDateOf('2026-12-08T19:00:00Z')).toBe('2026-12-09');
    expect(istDateOf('2026-12-08T17:00:00+05:30')).toBe('2026-12-08');
  });

  it('measures minutes between instants with different offsets', () => {
    expect(minutesBetween('2026-12-08T11:30:00Z', '2026-12-08T17:45:00+05:30')).toBe(45);
  });

  it('gives IST midnight of a calendar date', () => {
    expect(istMidnightMs(toIsoDate('2026-12-09'))).toBe(Date.parse('2026-12-08T18:30:00Z'));
  });
});
