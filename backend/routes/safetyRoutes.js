import express from "express";
import axios from "axios";

const router = express.Router();

// Existing car routes endpoint
router.post("/routes", async (req, res) => {
  try {
    const { source, destination } = req.body;
    
    console.log("📍 Route request:", { source, destination });
    
    // Mock response for car routes
    const mockRoutes = [
      {
        id: 1,
        name: "Safe Highway Route",
        distance_km: "15.2",
        duration_min: "25.5",
        safetyScore: 4.8,
        safetyLabel: "Very Safe",
        safetyColor: "#10b981",
        safetyIcon: "🟢",
        riskFactors: ["Minimal crime risk", "Well-lit areas"],
        recommended: true,
        coordinates: [
          [17.348, 78.557],
          [17.365, 78.535],
          [17.385, 78.505],
          [17.447, 78.386]
        ]
      },
      {
        id: 2,
        name: "City Center Route", 
        distance_km: "12.8",
        duration_min: "28.3",
        safetyScore: 3.2,
        safetyLabel: "Moderate",
        safetyColor: "#f59e0b", 
        safetyIcon: "🟠",
        riskFactors: ["Moderate traffic", "Some poorly lit areas"],
        recommended: false,
        coordinates: [
          [17.348, 78.557],
          [17.358, 78.540],
          [17.370, 78.515],
          [17.447, 78.386]
        ]
      }
    ];
    
    res.json({
      success: true,
      source,
      destination,
      routes: mockRoutes,
      summary: {
        totalRoutes: mockRoutes.length,
        safestScore: 4.8,
        recommendedRoute: 1
      }
    });
    
  } catch (error) {
    console.error("Error in routes endpoint:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});

// Bike routes endpoint
router.post("/bike-routes", async (req, res) => {
  try {
    const { source, destination } = req.body;
    
    if (!source || !destination) {
      return res.status(400).json({
        success: false,
        error: "Source and destination coordinates are required"
      });
    }
    
    console.log(`🚴 Bike route request: [${source}] → [${destination}]`);
    
    // Generate multiple bike route variations
    const bikeRoutes = generateBikeRouteVariations(source, destination);
    
    // Calculate safety scores for each route
    const scoredRoutes = bikeRoutes.map(route => {
      const safety = calculateBikeSafetyScore(route);
      const labelInfo = getSafetyLabel(parseFloat(safety.score));
      
      return {
        ...route,
        safetyScore: parseFloat(safety.score),
        safetyLabel: labelInfo.level,
        safetyColor: labelInfo.color,
        safetyIcon: labelInfo.icon,
        riskFactors: safety.factors,
        isRisky: parseFloat(safety.score) < 2.5
      };
    });
    
    // Sort by safety score (safest first)
    const sortedRoutes = scoredRoutes.sort((a, b) => b.safetyScore - a.safetyScore);
    
    // Mark recommended route
    if (sortedRoutes.length > 0) {
      sortedRoutes[0].recommended = true;
    }
    
    res.json({
      success: true,
      source,
      destination,
      transportMode: "bike",
      routes: sortedRoutes,
      summary: {
        totalRoutes: sortedRoutes.length,
        safestScore: sortedRoutes[0]?.safetyScore,
        recommendedRoute: sortedRoutes[0]?.id
      }
    });
    
  } catch (error) {
    console.error("Bike route calculation error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to calculate bike routes"
    });
  }
});

// Test endpoint
router.get("/test", (req, res) => {
  res.json({
    message: "Safety routes API is working!",
    timestamp: new Date().toISOString()
  });
});

// Helper functions

// Generate bike-specific safety score
function calculateBikeSafetyScore(route) {
  let score = 5.0;
  const factors = [];
  
  // Crime impact (higher weight for bikes)
  if (route.crime > 0) {
    score -= route.crime * 0.9;
    factors.push(`Crime risk level: ${route.crime}/5`);
  }
  
  // Lighting impact (very important for bikes)
  if (route.darkAreas > 0) {
    score -= route.darkAreas * 0.8;
    factors.push(`Poorly lit sections: ${route.darkAreas}`);
  }
  
  // Traffic impact (critical for bike safety)
  if (route.traffic > 1) {
    score -= (route.traffic - 1) * 0.5;
    factors.push(`Heavy traffic: ${route.traffic}/4`);
  }
  
  // Bike-specific factors
  if (route.steepSlopes > 0) {
    score -= route.steepSlopes * 0.3;
    factors.push(`Steep slopes: ${route.steepSlopes} sections`);
  }
  
  if (route.bikeLanes === 'none') {
    score -= 0.8;
    factors.push('No dedicated bike lanes');
  } else if (route.bikeLanes === 'partial') {
    score -= 0.4;
    factors.push('Partial bike lanes');
  }
  
  // Distance factor
  const distanceRisk = Math.min(route.distance_km / 50, 0.7);
  score -= distanceRisk;
  
  return {
    score: Math.max(score, 0).toFixed(1),
    factors: factors.length > 0 ? factors : ["Safe bike route with minimal risks"]
  };
}

// Generate multiple bike route variations
function generateBikeRouteVariations(source, destination) {
  const baseCoordinates = [source, [17.365, 78.535], [17.385, 78.505], destination];
  
  return [
    {
      id: 1,
      name: "Safest Bike Route",
      variation: "safest",
      distance_km: "8.7",
      duration_min: "38.0",
      coordinates: baseCoordinates,
      crime: 1,
      darkAreas: 0,
      traffic: 1,
      steepSlopes: 0,
      bikeLanes: 'full',
      description: "Prioritizes safety with dedicated bike lanes and well-lit roads"
    },
    {
      id: 2,
      name: "Balanced Bike Route", 
      variation: "balanced",
      distance_km: "7.9",
      duration_min: "32.0",
      coordinates: baseCoordinates,
      crime: 2,
      darkAreas: 1,
      traffic: 2,
      steepSlopes: 1,
      bikeLanes: 'partial',
      description: "Good balance between safety and direct routing"
    },
    {
      id: 3,
      name: "Quickest Bike Route",
      variation: "fastest", 
      distance_km: "6.5",
      duration_min: "25.0",
      coordinates: baseCoordinates,
      crime: 3,
      darkAreas: 2,
      traffic: 3,
      steepSlopes: 0,
      bikeLanes: 'none',
      description: "Shortest path but through higher risk areas"
    },
    {
      id: 4,
      name: "Scenic Bike Route",
      variation: "scenic",
      distance_km: "9.8",
      duration_min: "42.0",
      coordinates: baseCoordinates,
      crime: 0,
      darkAreas: 0,
      traffic: 1,
      steepSlopes: 2,
      bikeLanes: 'full', 
      description: "Picturesque route through parks and low-traffic areas"
    }
  ];
}

// Safety label function
function getSafetyLabel(score) {
  if (score >= 4.5) return { level: "Very Safe", color: "#10b981", icon: "🟢" };
  if (score >= 3.5) return { level: "Safe", color: "#3b82f6", icon: "🔵" };
  if (score >= 2.5) return { level: "Moderate", color: "#f59e0b", icon: "🟠" };
  if (score >= 1.5) return { level: "Risky", color: "#ef4444", icon: "🔴" };
  return { level: "Dangerous", color: "#7f1d1d", icon: "⚫" };
}

// Export the router
export { router };