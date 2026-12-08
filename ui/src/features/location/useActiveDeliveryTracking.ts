import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';

import { DeliveryStatus } from '../../types/delivery';
import { submitLocationRequest } from '../profile/ridersApi';

const ACTIVE: DeliveryStatus[] = [
  'ACCEPTED',
  'ARRIVED_AT_PICKUP',
  'PICKED_UP',
  'ARRIVED_AT_DROPOFF',
];

const UPDATE_INTERVAL_MS = 15000;

type TrackingState = {
  permission: Location.PermissionStatus | 'undetermined';
  coords: { latitude: number; longitude: number } | null;
  error: string | null;
};

/**
 * Foreground-only tracking while a delivery is active.
 * Posts coordinates to POST /riders/me/location on an interval.
 */
export function useActiveDeliveryTracking(
  deliveryId: string | undefined,
  status: DeliveryStatus | undefined,
) {
  const [state, setState] = useState<TrackingState>({
    permission: 'undetermined',
    coords: null,
    error: null,
  });
  const shouldTrack = Boolean(deliveryId && status && ACTIVE.includes(status));
  const latestCoords = useRef<TrackingState['coords']>(null);

  useEffect(() => {
    if (!shouldTrack || !deliveryId) {
      return;
    }

    let cancelled = false;
    let watchSub: Location.LocationSubscription | null = null;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    async function start() {
      try {
        const existing = await Location.getForegroundPermissionsAsync();
        let status = existing.status;
        if (status !== Location.PermissionStatus.GRANTED) {
          const requested = await Location.requestForegroundPermissionsAsync();
          status = requested.status;
        }

        if (cancelled) {
          return;
        }

        if (status !== Location.PermissionStatus.GRANTED) {
          setState({
            permission: status,
            coords: null,
            error: 'Location permission denied. Tracking is paused.',
          });
          return;
        }

        setState((current) => ({
          ...current,
          permission: status,
          error: null,
        }));

        // Web often lacks continuous watch; poll getCurrentPosition instead.
        if (Platform.OS === 'web') {
          const tick = async () => {
            try {
              const position = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
              });
              if (cancelled) {
                return;
              }
              const coords = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
              };
              latestCoords.current = coords;
              setState((current) => ({ ...current, coords, error: null }));
              await submitLocationRequest({ ...coords, deliveryId });
            } catch {
              if (!cancelled) {
                setState((current) => ({
                  ...current,
                  error: 'Could not read GPS. Check that location is enabled.',
                }));
              }
            }
          };

          await tick();
          intervalId = setInterval(() => {
            void tick();
          }, UPDATE_INTERVAL_MS);
          return;
        }

        watchSub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: UPDATE_INTERVAL_MS,
            distanceInterval: 25,
          },
          (position) => {
            const coords = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };
            latestCoords.current = coords;
            setState((current) => ({
              ...current,
              coords,
              error: null,
            }));
          },
        );

        intervalId = setInterval(() => {
          const coords = latestCoords.current;
          if (!coords) {
            return;
          }
          void submitLocationRequest({ ...coords, deliveryId }).catch(() => {
            setState((current) => ({
              ...current,
              error: 'Location update failed to reach the API.',
            }));
          });
        }, UPDATE_INTERVAL_MS);
      } catch {
        if (!cancelled) {
          setState((current) => ({
            ...current,
            error: 'Location services are unavailable right now.',
          }));
        }
      }
    }

    void start();

    return () => {
      cancelled = true;
      watchSub?.remove();
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [shouldTrack, deliveryId]);

  return state;
}
