export type Availability = 'ONLINE' | 'OFFLINE';

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type Rider = {
  id: string;
  name: string;
  riderCode: string;
  /** Not collected at sign-up any more; seeded demo riders still have one. */
  phone?: string;
  email?: string;
  availability: Availability;
  verificationStatus: VerificationStatus;
};
