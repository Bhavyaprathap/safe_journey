// Safety zone impact calculator
export function checkSafetyZones(route, safetyZones) {
  let penalty = 0;
  const factors = [];
  const affectedZones = [];
  
  safetyZones.forEach(zone => {
    // Simple distance check (in production, use proper geometry calculations)
    const routeCoordinates = route.coordinates || [];
    const isNearRoute = routeCoordinates.some(coord => {
      const distance = calculateDistance(coord[0], coord[1], zone.lat, zone.lng);
      return distance < 2; // Within 2km
    });
    
    if (isNearRoute) {
      const zonePenalty = zone.severity / 10;
      penalty += zonePenalty;
      factors.push(`${zone.type} zone: ${zone.note}`);
      affectedZones.push(zone);
    }
  });
  
  return { penalty, factors, zones: affectedZones };
}

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export function calculateRouteSafety(route) {
  // Enhanced safety calculation logic
  return {
    score: Math.max(5 - (route.crime * 0.7 + route.darkAreas * 0.5 + route.traffic * 0.3), 0).toFixed(1),
    factors: []
  };
}