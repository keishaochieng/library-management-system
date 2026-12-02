const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Fine for a late return.
 * - Returned on or before the due date: 0.
 * - Late: ratePerDay for every started day (1 hour late counts as 1 day).
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const lateMs = returnDate.getTime() - dueDate.getTime();
  if (lateMs <= 0 || ratePerDay <= 0) return 0;
  const daysLate = Math.ceil(lateMs / MS_PER_DAY);
  return daysLate * ratePerDay;
}
