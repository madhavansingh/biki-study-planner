import { toIsoDate } from '@/lib/calendarDate';

import {
  parseDailyMinutes,
  validateAdjustWhenBehind,
  validateDailyMinutes,
  validateExamDate,
  validatePlannerDraft,
  validateSubjects,
} from './validation';

const DEMO_DATE = toIsoDate('2026-12-07');

const VALID_DRAFT = {
  examDate: '2026-12-14',
  dailyMinutes: '120',
  subjects: ['Science', 'Mathematics'],
  adjustWhenBehind: true,
} as const;

describe('validateExamDate', () => {
  it('requires a date and says how to fix it', () => {
    const message = validateExamDate('', DEMO_DATE);
    expect(message).toMatch(/exam date is required/i);
    expect(message).toMatch(/choose/i);
  });

  it('rejects a date before the demo date', () => {
    const message = validateExamDate('2026-12-01', DEMO_DATE);
    expect(message).toMatch(/before/i);
    expect(message).toMatch(/Tue, 8 Dec 2026 or later/);
  });

  it('rejects a date equal to the demo date (today)', () => {
    const message = validateExamDate('2026-12-07', DEMO_DATE);
    expect(message).toMatch(/today/i);
    expect(message).toMatch(/Tue, 8 Dec 2026 or later/);
  });

  it('accepts the day after the demo date and later dates', () => {
    expect(validateExamDate('2026-12-08', DEMO_DATE)).toBeNull();
    expect(validateExamDate('2027-03-01', DEMO_DATE)).toBeNull();
  });

  it('rejects an impossible calendar date', () => {
    expect(validateExamDate('2026-02-30', DEMO_DATE)).toMatch(/not a real calendar date/i);
  });

  it('follows the injected demo date, not the machine clock', () => {
    const laterDemoDate = toIsoDate('2027-01-10');
    expect(validateExamDate('2026-12-14', laterDemoDate)).toMatch(/before/i);
    expect(validateExamDate('2027-01-11', laterDemoDate)).toBeNull();
  });
});

describe('parseDailyMinutes / validateDailyMinutes', () => {
  it.each([30, 45, 120, 225, 240])('accepts %i minutes', (minutes) => {
    expect(validateDailyMinutes(String(minutes))).toBeNull();
    expect(validateDailyMinutes(minutes)).toBeNull();
  });

  it('rejects 15 minutes as below the minimum', () => {
    expect(validateDailyMinutes('15')).toMatch(/below the 30-minute minimum/i);
  });

  it('rejects 255 minutes as above the maximum', () => {
    expect(validateDailyMinutes('255')).toMatch(/above the 240-minute/i);
  });

  it('rejects a value that is not a 15-minute step and suggests neighbours', () => {
    const message = validateDailyMinutes('50');
    expect(message).toMatch(/15-minute steps/i);
    expect(message).toMatch(/45 or 60/);
  });

  it('rejects a missing value instead of treating it as zero', () => {
    expect(validateDailyMinutes('')).toMatch(/required/i);
    expect(validateDailyMinutes('   ')).toMatch(/required/i);
    expect(validateDailyMinutes(undefined)).toMatch(/required/i);
  });

  it.each(['60.5', '1e2', '-30', 'abc', '0x3C'])('rejects non-whole-number input %s', (value) => {
    expect(validateDailyMinutes(value)).toMatch(/whole number/i);
  });

  it('parses only whole-number minutes', () => {
    expect(parseDailyMinutes(' 90 ')).toBe(90);
    expect(parseDailyMinutes('90.0')).toBeNull();
    expect(parseDailyMinutes(Number.NaN)).toBeNull();
  });
});

describe('validateSubjects', () => {
  it('requires at least one subject', () => {
    expect(validateSubjects([])).toMatch(/choose at least one subject/i);
  });

  it.each([
    [['Mathematics']],
    [['English', 'History']],
    [['Mathematics', 'Science', 'English', 'History']],
  ])('accepts %j', (subjects) => {
    expect(validateSubjects(subjects)).toBeNull();
  });

  it('rejects duplicate selections', () => {
    expect(validateSubjects(['Science', 'Science'])).toMatch(/more than once/i);
  });

  it('rejects unsupported subjects', () => {
    expect(validateSubjects(['Mathematics', 'Art'])).toMatch(/"Art" is not a supported subject/);
  });

  it('rejects an undefined entry as unsupported', () => {
    expect(validateSubjects(['Science', undefined])).toMatch(/"undefined" is not a supported/);
  });

  it('rejects a non-list value', () => {
    expect(validateSubjects('Mathematics')).toMatch(/choose at least one subject/i);
  });
});

describe('validateAdjustWhenBehind', () => {
  it('accepts true and false', () => {
    expect(validateAdjustWhenBehind(true)).toBeNull();
    expect(validateAdjustWhenBehind(false)).toBeNull();
  });

  it('rejects anything that is not a boolean', () => {
    expect(validateAdjustWhenBehind('true')).toMatch(/on or off/i);
    expect(validateAdjustWhenBehind(undefined)).toMatch(/on or off/i);
  });
});

describe('validatePlannerDraft', () => {
  it('returns a typed PlannerInput for a valid draft', () => {
    const result = validatePlannerDraft(VALID_DRAFT, DEMO_DATE);
    expect(result).toEqual({
      ok: true,
      value: {
        examDate: '2026-12-14',
        dailyMinutes: 120,
        // normalised to the assessment's subject order
        subjects: ['Mathematics', 'Science'],
        adjustWhenBehind: true,
      },
    });
  });

  it.each([true, false])('carries adjustWhenBehind = %s into the validated input', (value) => {
    const result = validatePlannerDraft({ ...VALID_DRAFT, adjustWhenBehind: value }, DEMO_DATE);
    expect(result.ok && result.value.adjustWhenBehind).toBe(value);
  });

  it('reports every invalid field at once', () => {
    const result = validatePlannerDraft(
      { examDate: '2026-12-07', dailyMinutes: '25', subjects: [], adjustWhenBehind: 'yes' },
      DEMO_DATE,
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual([
      'adjustWhenBehind',
      'dailyMinutes',
      'examDate',
      'subjects',
    ]);
  });

  it('reports only the invalid field when the others are valid', () => {
    const result = validatePlannerDraft({ ...VALID_DRAFT, dailyMinutes: '50' }, DEMO_DATE);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors)).toEqual(['dailyMinutes']);
  });
});
