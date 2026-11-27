import { stableStringify } from './stableStringify';

describe('stableStringify', () => {
  it('ignores object key order', () => {
    expect(stableStringify({ b: 1, a: { d: 2, c: 3 } })).toBe(
      stableStringify({ a: { c: 3, d: 2 }, b: 1 }),
    );
  });

  it('keeps array order significant', () => {
    expect(stableStringify(['Science', 'English'])).not.toBe(
      stableStringify(['English', 'Science']),
    );
  });

  it('distinguishes different values', () => {
    expect(stableStringify({ dailyMinutes: 60 })).not.toBe(stableStringify({ dailyMinutes: 75 }));
  });

  it('drops undefined properties like JSON does', () => {
    expect(stableStringify({ a: 1, b: undefined })).toBe('{"a":1}');
  });
});
