
import { calculateDistance } from "./distance.js";

const AVERAGE_SPEED_KMH = 25;
const ROAD_DISTANCE_FACTOR = 1.3;

export function calculateETA(
  prepMinutes: number,
  restaurantLat: number,
  restaurantLng: number,
  userLat: number,
  userLng: number
): number {
  const distance = calculateDistance(
    restaurantLat,
    restaurantLng,
    userLat,
    userLng
  );

  const roadDistance =
    distance * ROAD_DISTANCE_FACTOR;

  const travelMinutes =
    (roadDistance / AVERAGE_SPEED_KMH) * 60;

  return Math.ceil(
    prepMinutes + travelMinutes
  );
}
