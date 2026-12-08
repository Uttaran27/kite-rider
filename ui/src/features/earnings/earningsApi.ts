import { apiClient, getErrorMessage } from '../../services/api/client';
import { EarningsRecord, EarningsStatus } from '../../types/earnings';

export type EarningsSummary = {
  today: string;
  todayEarnings: number;
  todayCompletedCount: number;
  pendingTotal: number;
  approvedTotal: number;
  paidTotal: number;
  /** Sum of every completed delivery's earnings, from the first day. */
  lifetimeTotal: number;
  /** Jobs assigned to the rider that are not yet delivered or failed. */
  openCount: number;
  /** What those open jobs will pay once completed. */
  openAmount: number;
};

type SummaryResponse = {
  success: boolean;
  data: EarningsSummary;
};

type HistoryResponse = {
  success: boolean;
  data: {
    records: EarningsRecord[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export async function fetchEarningsSummary(): Promise<EarningsSummary> {
  try {
    const { data } = await apiClient.get<SummaryResponse>('/earnings/summary');
    return data.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Could not load earnings summary.'));
  }
}

export type DailyEarningsPoint = {
  /** Calendar day in IST, YYYY-MM-DD. */
  date: string;
  deliveries: number;
  amount: number;
};

export type DailyEarnings = {
  from: string;
  to: string;
  days: DailyEarningsPoint[];
  totalAmount: number;
  totalDeliveries: number;
};

type DailyResponse = {
  success: boolean;
  data: DailyEarnings;
};

export async function fetchDailyEarnings(days: number): Promise<DailyEarnings> {
  try {
    const { data } = await apiClient.get<DailyResponse>('/earnings/daily', {
      params: { days },
    });
    return data.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Could not load the earnings chart.'));
  }
}

export async function fetchEarningsHistory(options?: {
  page?: number;
  limit?: number;
  status?: EarningsStatus;
}): Promise<HistoryResponse['data']> {
  try {
    const { data } = await apiClient.get<HistoryResponse>('/earnings/history', {
      params: {
        page: options?.page ?? 1,
        limit: options?.limit ?? 50,
        status: options?.status,
      },
    });
    return data.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Could not load earnings history.'));
  }
}
