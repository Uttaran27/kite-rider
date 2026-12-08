import { EarningsRecord, EarningsStatus } from '../../types/earnings';

export function sumByStatus(records: EarningsRecord[], status: EarningsStatus): number {
  return records
    .filter((record) => record.status === status)
    .reduce((total, record) => total + record.amount, 0);
}

export function formatRupee(amount: number): string {
  return `₹${amount}`;
}

export function formatEarnedOn(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
