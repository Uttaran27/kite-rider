export type EarningsStatus = 'PENDING' | 'APPROVED' | 'PAID';

export type EarningsRecord = {
  id: string;
  deliveryCode: string;
  amount: number;
  status: EarningsStatus;
  earnedOn: string;
};
