import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-12-01T12:00:00.000Z');
  const rate = 10;

  it('returns 0 for an on-time return', () => {
    const early = new Date('2026-11-28T09:00:00.000Z');
    expect(calculateFine(dueDate, early, rate)).toBe(0);
    expect(calculateFine(dueDate, dueDate, rate)).toBe(0);
  });

  it('charges the daily rate for each day a book is late', () => {
    const threeDaysLate = new Date('2026-12-04T12:00:00.000Z');
    expect(calculateFine(dueDate, threeDaysLate, rate)).toBe(30);
  });

  it('counts a part of a day as a full day', () => {
    const oneHourLate = new Date('2026-12-01T13:00:00.000Z');
    expect(calculateFine(dueDate, oneHourLate, rate)).toBe(10);
  });
});
