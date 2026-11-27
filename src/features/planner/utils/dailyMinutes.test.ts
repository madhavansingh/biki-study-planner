import { stepDailyMinutes } from './dailyMinutes';

describe('stepDailyMinutes', () => {
  it('moves one 15-minute step from a valid value', () => {
    expect(stepDailyMinutes('120', 1)).toBe('135');
    expect(stepDailyMinutes('120', -1)).toBe('105');
  });

  it('stays within 30–240', () => {
    expect(stepDailyMinutes('240', 1)).toBe('240');
    expect(stepDailyMinutes('30', -1)).toBe('30');
    expect(stepDailyMinutes('500', -1)).toBe('240');
    expect(stepDailyMinutes('5', 1)).toBe('30');
  });

  it('snaps an off-step value to the nearest valid step in the chosen direction', () => {
    expect(stepDailyMinutes('50', 1)).toBe('60');
    expect(stepDailyMinutes('50', -1)).toBe('45');
  });

  it('starts from the minimum when the field is empty or not a number', () => {
    expect(stepDailyMinutes('', 1)).toBe('30');
    expect(stepDailyMinutes('abc', -1)).toBe('30');
  });
});
