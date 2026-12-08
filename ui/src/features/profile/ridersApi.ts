import { apiClient, getErrorMessage } from '../../services/api/client';
import { Availability, Rider } from '../../types/rider';

type RiderResponse = {
  success: boolean;
  data: { rider: Rider };
};

export async function updateAvailabilityRequest(
  availability: Availability,
): Promise<Rider> {
  try {
    const { data } = await apiClient.patch<RiderResponse>(
      '/riders/me/availability',
      { availability },
    );
    return data.data.rider;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Could not update availability.'));
  }
}

export async function submitLocationRequest(input: {
  latitude: number;
  longitude: number;
  deliveryId?: string;
}): Promise<void> {
  try {
    await apiClient.post('/riders/me/location', input);
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Could not submit location.'));
  }
}
