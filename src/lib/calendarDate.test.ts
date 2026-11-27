import { addDays, compareIsoDates, parseIsoDate, resolveDemoDate, toIsoDate } from './calendarDate';

describe('parseIsoDate', () => {
  it.each(['2026-12-08', '2024-02-29', '2027-01-01'])(
    'accepts the real calendar date %s',
    (value) => {
      expect(parseIsoDate(value)).toBe(value);
    },
  );

  it.each([
    ['', 'empty'],
    ['2026-02-30', 'day does not exist'],
    ['2025-02-29', 'not a leap year'],
    ['2026-13-01', 'month 13'],
    ['2026-12-00', 'day 0'],
    ['2026-1-5', 'not zero-padded'],
    ['08/12/2026', 'wrong format'],
    ['2026-12-08T00:00', 'has a time part'],
  ])('rejects %s (%s)', (value) => {
    expect(parseIsoDate(value)).toBeNull();
  });

  it('rejects non-string values', () => {
    expect(parseIsoDate(20261208)).toBeNull();
    expect(parseIsoDate(undefined)).toBeNull();
  });
});

describe('compareIsoDates', () => {
  it('orders calendar dates without any time-zone conversion', () => {
    const a = toIsoDate('2026-12-07');
    const b = toIsoDate('2026-12-08');
    expect(compareIsoDates(a, b)).toBeLessThan(0);
    expect(compareIsoDates(b, a)).toBeGreaterThan(0);
    expect(compareIsoDates(a, toIsoDate('2026-12-07'))).toBe(0);
  });
});

describe('addDays', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays(toIsoDate('2026-12-31'), 1)).toBe('2027-01-01');
    expect(addDays(toIsoDate('2026-03-01'), -1)).toBe('2026-02-28');
    expect(addDays(toIsoDate('2026-12-07'), 1)).toBe('2026-12-08');
  });
});

describe('toIsoDate', () => {
  it('throws on an invalid constant instead of producing a bad date', () => {
    expect(() => toIsoDate('2026-02-30')).toThrow(/invalid calendar date/i);
  });
});

describe('resolveDemoDate', () => {
  it('uses a valid injected value', () => {
    expect(resolveDemoDate('2027-01-15')).toEqual({ date: '2027-01-15', source: 'env' });
  });

  it('falls back to 7 Dec 2026 when nothing is injected', () => {
    expect(resolveDemoDate(undefined)).toEqual({ date: '2026-12-07', source: 'default' });
    expect(resolveDemoDate('')).toEqual({ date: '2026-12-07', source: 'default' });
  });

  it('falls back to 7 Dec 2026 and reports an invalid injected value', () => {
    expect(resolveDemoDate('2026-02-30')).toEqual({
      date: '2026-12-07',
      source: 'invalidEnv',
      rejectedValue: '2026-02-30',
    });
  });
});
