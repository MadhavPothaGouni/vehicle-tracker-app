// Haversine formula to calculate distance between two lat/lon points (in km)
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Speed between two consecutive points
export function calculateSpeedKmH(currentIndex, routeData) {
  if (currentIndex === 0 || routeData.length < 2) return "0.00";

  const curr = routeData[currentIndex];
  const prev = routeData[currentIndex - 1];
  if (!curr || !prev) return "0.00";

  const distanceKm = calculateDistanceKm(prev.lat, prev.lng, curr.lat, curr.lng);
  const timeDiffHrs =
    (new Date(curr.timestamp) - new Date(prev.timestamp)) / (1000 * 60 * 60);
  if (timeDiffHrs <= 0) return "0.00";

  return (distanceKm / timeDiffHrs).toFixed(2);
}

// New function: calculate total distance up to currentIndex
export function calculateTotalDistanceKm(currentIndex, routeData) {
  if (routeData.length <= 1 || currentIndex === 0) return "0.00";

  let totalDistance = 0;
  for (let i = 1; i <= currentIndex; i++) {
    const prev = routeData[i - 1];
    const curr = routeData[i];
    if (prev && curr) {
      totalDistance += calculateDistanceKm(prev.lat, prev.lng, curr.lat, curr.lng);
    }
  }
  return totalDistance.toFixed(2);
}
