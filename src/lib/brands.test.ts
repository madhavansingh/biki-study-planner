import { isIsoDateTimeWithOffset, toIsoDateTime } from './brands';

describe('ISO date-time with offset', () => {
  it.each(['2026-12-08T17:00:00+05:30', '2026-12-08T11:30:00Z', '2026-12-08T11:30:00.000Z'])(
    'accepts %s',
    (value) => {
      expect(isIsoDateTimeWithOffset(value)).toBe(true);
    },
  );

  it.each(['2026-12-08T17:00:00', '2026-12-08', 'tomorrow 5pm', '2026-13-08T17:00:00Z', ''])(
    'rejects ambiguous or invalid %s',
    (value) => {
      expect(isIsoDateTimeWithOffset(value)).toBe(false);
    },
  );

  it('refuses to brand an invalid value', () => {
    expect(() => toIsoDateTime('2026-12-08T17:00:00')).toThrow();
  });
});
