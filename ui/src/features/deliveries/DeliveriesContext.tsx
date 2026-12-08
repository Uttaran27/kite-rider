import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { Delivery, DeliveryStatus } from '../../types/delivery';
import { useAuth } from '../auth/AuthContext';
import { useAssignmentAlerts } from '../notifications/useAssignmentAlerts';
import {
  acceptDeliveryRequest,
  fetchDeliveriesForDutyMode,
  rejectDeliveryRequest,
  updateDeliveryStatusRequest,
  uploadProofRequest,
  verifyOtpRequest,
} from './deliveriesApi';
import { getNextStatus } from './statusTransitions';

const ALERT_POLL_MS = 45_000;

type DeliveriesContextValue = {
  deliveries: Delivery[];
  isLoading: boolean;
  error: string | null;
  isOnline: boolean;
  refresh: () => Promise<void>;
  getDelivery: (id: string) => Delivery | undefined;
  acceptDelivery: (id: string) => Promise<void>;
  rejectDelivery: (id: string) => Promise<void>;
  advanceStatus: (id: string) => Promise<void>;
  verifyOtp: (id: string, otp: string) => Promise<void>;
  uploadProof: (
    id: string,
    asset: { uri: string; mimeType?: string | null; fileName?: string | null },
  ) => Promise<void>;
};

const DeliveriesContext = createContext<DeliveriesContextValue | null>(null);

function upsertDelivery(list: Delivery[], delivery: Delivery): Delivery[] {
  const index = list.findIndex((item) => item.id === delivery.id);
  if (index === -1) {
    return [delivery, ...list];
  }
  const next = [...list];
  next[index] = delivery;
  return next;
}

export function DeliveriesProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, isRestoringSession, rider } = useAuth();
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [upcomingForAlerts, setUpcomingForAlerts] = useState<Delivery[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isOnline = rider?.availability === 'ONLINE';

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const next = await fetchDeliveriesForDutyMode(isOnline);
      setDeliveries(next.deliveries);
      setUpcomingForAlerts(next.upcomingForAlerts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load deliveries.');
    } finally {
      setIsLoading(false);
    }
  }, [isOnline]);

  useEffect(() => {
    if (isRestoringSession) {
      return;
    }
    if (!isSignedIn) {
      setDeliveries([]);
      setUpcomingForAlerts([]);
      setError(null);
      return;
    }
    void refresh();
  }, [isSignedIn, isRestoringSession, isOnline, refresh]);

  // Quiet poll so upcoming assignments can notify even while offline.
  useEffect(() => {
    if (!isSignedIn || isRestoringSession) {
      return;
    }
    const timer = setInterval(() => {
      void refresh();
    }, ALERT_POLL_MS);
    return () => clearInterval(timer);
  }, [isSignedIn, isRestoringSession, refresh]);

  useAssignmentAlerts(
    upcomingForAlerts,
    isSignedIn && !isRestoringSession,
  );

  const acceptDelivery = useCallback(async (id: string) => {
    const delivery = await acceptDeliveryRequest(id);
    setDeliveries((current) => upsertDelivery(current, delivery));
    setUpcomingForAlerts((current) =>
      current.filter((item) => item.id !== delivery.id),
    );
  }, []);

  const rejectDelivery = useCallback(async (id: string) => {
    await rejectDeliveryRequest(id);
    setDeliveries((current) => current.filter((delivery) => delivery.id !== id));
    setUpcomingForAlerts((current) => current.filter((delivery) => delivery.id !== id));
  }, []);

  const advanceStatus = useCallback(async (id: string) => {
    const current = deliveries.find((delivery) => delivery.id === id);
    if (!current) {
      throw new Error('Delivery not found.');
    }
    const nextStatus = getNextStatus(current.status);
    if (!nextStatus) {
      throw new Error('No further status for this delivery.');
    }
    const updated = await updateDeliveryStatusRequest(id, nextStatus as DeliveryStatus);
    setDeliveries((list) => upsertDelivery(list, updated));
  }, [deliveries]);

  const verifyOtp = useCallback(async (id: string, otp: string) => {
    const updated = await verifyOtpRequest(id, otp);
    setDeliveries((list) => upsertDelivery(list, updated));
  }, []);

  const uploadProof = useCallback(
    async (
      id: string,
      asset: { uri: string; mimeType?: string | null; fileName?: string | null },
    ) => {
      const updated = await uploadProofRequest(id, asset);
      setDeliveries((list) => upsertDelivery(list, updated));
    },
    [],
  );

  const value = useMemo<DeliveriesContextValue>(
    () => ({
      deliveries,
      isLoading,
      error,
      isOnline,
      refresh,
      getDelivery: (id) => deliveries.find((delivery) => delivery.id === id),
      acceptDelivery,
      rejectDelivery,
      advanceStatus,
      verifyOtp,
      uploadProof,
    }),
    [
      deliveries,
      isLoading,
      error,
      isOnline,
      refresh,
      acceptDelivery,
      rejectDelivery,
      advanceStatus,
      verifyOtp,
      uploadProof,
    ],
  );

  return (
    <DeliveriesContext.Provider value={value}>{children}</DeliveriesContext.Provider>
  );
}

export function useDeliveries(): DeliveriesContextValue {
  const context = useContext(DeliveriesContext);
  if (!context) {
    throw new Error('useDeliveries must be used inside <DeliveriesProvider>');
  }
  return context;
}
