/**
 * Starter jobs handed to a newly registered rider so the app is not empty.
 * In a real system a dispatcher would assign work; this is portfolio demo data.
 * Disable with DEMO_STARTER_JOBS=false.
 */
type StarterPoint = {
  address: string;
  latitude: number;
  longitude: number;
  instructions?: string;
};

export type StarterDeliveryTemplate = {
  pickup: StarterPoint;
  dropoff: StarterPoint;
  customer: { name: string; phone: string };
  earningsAmount: number;
};

export const STARTER_DELIVERIES: StarterDeliveryTemplate[] = [
  {
    pickup: {
      address: 'Spice Route Kitchen, Market Road',
      latitude: 28.6312,
      longitude: 77.2185,
      instructions: 'Ask for the packed order at the counter',
    },
    dropoff: {
      address: '18 Maple Court, Block B',
      latitude: 28.6362,
      longitude: 77.2241,
      instructions: 'Call on arrival',
    },
    customer: { name: 'Ananya Rao', phone: '9000000031' },
    earningsAmount: 48,
  },
  {
    pickup: {
      address: 'CityCare Pharmacy, Station Road',
      latitude: 28.6334,
      longitude: 77.2203,
    },
    dropoff: {
      address: '4 Orchid Residency, Flat 301',
      latitude: 28.6288,
      longitude: 77.2262,
      instructions: 'Hand over to the resident only',
    },
    customer: { name: 'Vikram Desai', phone: '9000000032' },
    earningsAmount: 62,
  },
  {
    pickup: {
      address: 'Fresh Basket Grocers, Ring Road',
      latitude: 28.6279,
      longitude: 77.2149,
    },
    dropoff: {
      address: '27 Lotus Heights, Tower 2',
      latitude: 28.6391,
      longitude: 77.2288,
      instructions: 'Leave with security if unreachable',
    },
    customer: { name: 'Meera Joshi', phone: '9000000033' },
    earningsAmount: 40,
  },
];
