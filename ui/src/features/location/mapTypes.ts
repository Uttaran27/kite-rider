export type MapPoint = {
  latitude: number;
  longitude: number;
  title: string;
  description?: string;
};

export type DeliveryMapProps = {
  pickup?: MapPoint | null;
  dropoff?: MapPoint | null;
  rider?: MapPoint | null;
};

export function hasCoords(point?: MapPoint | null): point is MapPoint {
  return Boolean(
    point && Number.isFinite(point.latitude) && Number.isFinite(point.longitude),
  );
}
