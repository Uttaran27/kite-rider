import { Platform } from 'react-native';

import { apiClient, getErrorMessage } from '../../services/api/client';
import { Delivery, DeliveryStatus } from '../../types/delivery';

type ListResponse = {
  success: boolean;
  data: { deliveries: Delivery[] };
};

type OneResponse = {
  success: boolean;
  data: { delivery: Delivery | null };
};

type HistoryResponse = {
  success: boolean;
  data: {
    deliveries: Delivery[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type DutyModeDeliveries = {
  /** What the Deliveries list should show. */
  deliveries: Delivery[];
  /** ASSIGNED jobs used for local notifications (even while offline). */
  upcomingForAlerts: Delivery[];
};

function wrap<T>(promise: Promise<T>, fallback: string): Promise<T> {
  return promise.catch((error) => {
    throw new Error(getErrorMessage(error, fallback));
  });
}

function uniqueById(items: Delivery[]): Delivery[] {
  const byId = new Map<string, Delivery>();
  for (const delivery of items) {
    byId.set(delivery.id, delivery);
  }
  return Array.from(byId.values());
}

/**
 * Duty-mode lists:
 * - ONLINE  → everything (available + active + history)
 * - OFFLINE → past history only in the UI; upcoming still returned for notifications
 */
export async function fetchDeliveriesForDutyMode(
  isOnline: boolean,
): Promise<DutyModeDeliveries> {
  const [available, active, history] = await Promise.all([
    wrap(
      apiClient.get<ListResponse>('/deliveries/available').then((r) => r.data.data.deliveries),
      'Could not load available deliveries.',
    ),
    wrap(
      apiClient.get<OneResponse>('/deliveries/active').then((r) => r.data.data.delivery),
      'Could not load active delivery.',
    ),
    wrap(
      apiClient
        .get<HistoryResponse>('/deliveries/history', { params: { page: 1, limit: 50 } })
        .then((r) => r.data.data.deliveries),
      'Could not load delivery history.',
    ),
  ]);

  const upcomingForAlerts = available;

  if (!isOnline) {
    return {
      deliveries: history,
      upcomingForAlerts,
    };
  }

  return {
    deliveries: uniqueById([...available, ...(active ? [active] : []), ...history]),
    upcomingForAlerts,
  };
}

export async function acceptDeliveryRequest(id: string): Promise<Delivery> {
  const { data } = await wrap(
    apiClient.post<OneResponse>(`/deliveries/${id}/accept`),
    'Could not accept delivery.',
  );
  if (!data.data.delivery) {
    throw new Error('Accept succeeded but no delivery was returned.');
  }
  return data.data.delivery;
}

export async function rejectDeliveryRequest(id: string): Promise<void> {
  await wrap(apiClient.post(`/deliveries/${id}/reject`), 'Could not reject delivery.');
}

export async function updateDeliveryStatusRequest(
  id: string,
  status: DeliveryStatus,
): Promise<Delivery> {
  const { data } = await wrap(
    apiClient.patch<OneResponse>(`/deliveries/${id}/status`, { status }),
    'Could not update delivery status.',
  );
  if (!data.data.delivery) {
    throw new Error('Status update returned no delivery.');
  }
  return data.data.delivery;
}

export async function verifyOtpRequest(id: string, otp: string): Promise<Delivery> {
  const { data } = await wrap(
    apiClient.post<OneResponse>(`/deliveries/${id}/verify-otp`, { otp }),
    'Could not verify OTP.',
  );
  if (!data.data.delivery) {
    throw new Error('OTP verify returned no delivery.');
  }
  return data.data.delivery;
}

export async function uploadProofRequest(
  id: string,
  asset: { uri: string; mimeType?: string | null; fileName?: string | null },
): Promise<Delivery> {
  const mimeType = asset.mimeType ?? 'image/jpeg';
  const fileName = asset.fileName ?? `proof-${Date.now()}.jpg`;
  const form = new FormData();

  if (Platform.OS === 'web') {
    const response = await fetch(asset.uri);
    const blob = await response.blob();
    form.append('file', blob, fileName);
  } else {
    form.append(
      'file',
      {
        uri: asset.uri,
        name: fileName,
        type: mimeType,
      } as unknown as Blob,
    );
  }

  try {
    const { data } = await apiClient.post<OneResponse>(`/deliveries/${id}/proof`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (!data.data.delivery) {
      throw new Error('Proof upload returned no delivery.');
    }
    return data.data.delivery;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Could not upload proof of delivery.'));
  }
}
