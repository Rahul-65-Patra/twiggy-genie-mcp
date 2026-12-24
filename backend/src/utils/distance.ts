
export const CITY_COORDINATES: Record<
  string,
  { lat: number; lng: number }
> = {
  Bengaluru: {
    lat: 12.9716,
    lng: 77.5946
  },
  Mumbai: {
    lat: 19.0760,
    lng: 72.8777
  },
  Delhi: {
    lat: 28.6139,
    lng: 77.2090
  },
  Hyderabad: {
    lat: 17.3850,
    lng: 78.4867
  },
  Chennai: {
    lat: 13.0827,
    lng: 80.2707
  },
  Pune: {
    lat: 18.5204,
    lng: 73.8567
  }
};

export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const earthRadius = 6371;

  const toRadians = (value: number) =>
    value * Math.PI / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) ** 2;

  const safeA = Math.min(1, Math.max(0, a));

  const c = 2 * Math.atan2(
    Math.sqrt(safeA),
    Math.sqrt(1 - safeA)
  );

  return earthRadius * c;
}
