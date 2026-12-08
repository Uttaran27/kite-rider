export type DeliveryStatus =
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'ARRIVED_AT_PICKUP'
  | 'PICKED_UP'
  | 'ARRIVED_AT_DROPOFF'
  | 'DELIVERED'
  | 'FAILED';

export type DeliveryLocation = {
  address: string;
  instructions?: string;
  latitude?: number;
  longitude?: number;
};

export type Delivery = {
  id: string;
  deliveryCode: string;
  status: DeliveryStatus;
  pickup: DeliveryLocation;
  dropoff: DeliveryLocation;
  customer: {
    name: string;
    phone?: string;
  };
  earningsAmount: number;
  failureReason?: string;
  proofOfDeliveryUrl?: string;
  acceptedAt?: string;
  completedAt?: string;
  otpVerified?: boolean;
  requiresOtp?: boolean;
  requiresProof?: boolean;
};
