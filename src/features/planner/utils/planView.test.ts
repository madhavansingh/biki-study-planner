import { VALID_PLAN } from '@/test/fixtures/plans';

import { toPlanDisplay } from './planView';

describe('toPlanDisplay', () => {
  it('groups sessions under their IST study day in time order', () => {
    const reversed = { ...VALID_PLAN, sessions: [...VALID_PLAN.sessions].reverse() };
    const display = toPlanDisplay(reversed);
    expect(display.days.map((d) => d.date)).toEqual(['2026-12-08', '2026-12-09']);
    expect(display.days[0]?.sessions.map((s) => s.session.id)).toEqual([
      'plan_0001-s01',
      'plan_0001-s02',
    ]);
    expect(display.input).toBe(VALID_PLAN.input);
  });
});
