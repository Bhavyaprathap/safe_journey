import React, { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap, Tooltip } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix for default markers
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

// Custom icons
const startIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

const endIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

const userIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

// Map updater component
function MapUpdater({ center }) {
  const map = useMap()
  
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom())
    }
  }, [center, map])
  
  return null
}

const MapComponent = ({ 
  routes, 
  selectedRoute, 
  setSelectedRoute, 
  userLocation, 
  mapCenter,
  setShowRiskAlert,
  setPendingRiskyRoute 
}) => {
  const [hoveredRoute, setHoveredRoute] = useState(null)

  const getRouteColor = (safetyScore) => {
    if (safetyScore >= 4.5) return '#10b981' // Green
    if (safetyScore >= 3.5) return '#3b82f6' // Blue
    if (safetyScore >= 2.5) return '#f59e0b' // Orange
    return '#ef4444' // Red
  }

  const getRouteWeight = (route) => {
    return route.id === selectedRoute?.id ? 8 : 5
  }

  const getRouteOpacity = (route) => {
    if (route.id === selectedRoute?.id) return 0.9
    if (route.id === hoveredRoute?.id) return 0.8
    return 0.6
  }

  const getRouteDashArray = (route) => {
    if (route.id === selectedRoute?.id) return null
    return route.variation === 'scenic' ? '10, 10' : null
  }

  const handleRouteClick = (route) => {
    // Check if the route is risky (score < 2.5)
    if (route.isRisky) {
      setPendingRiskyRoute(route)
      setShowRiskAlert(true)
    } else {
      setSelectedRoute(route)
      // Start navigation logic would go here
      console.log(`🚴 Starting navigation on route: ${route.name}`)
      alert(`🚴 Navigation started on: ${route.name}\nDistance: ${route.distance_km} km | Time: ${route.duration_min} min`)
    }
  }

  const getSafetyIcon = (score) => {
    if (score >= 4.5) return '🟢'
    if (score >= 3.5) return '🔵'
    if (score >= 2.5) return '🟠'
    return '🔴'
  }

  return (
    <div className="map-container">
      <MapContainer 
        center={mapCenter} 
        zoom={13} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        <MapUpdater center={mapCenter} />

        {/* User location marker */}
        {userLocation && (
          <Marker position={userLocation} icon={userIcon}>
            <Popup>
              <div className="popup-content">
                <strong>Your Current Location</strong>
                <br />
                📍 {userLocation[0].toFixed(4)}, {userLocation[1].toFixed(4)}
              </div>
            </Popup>
          </Marker>
        )}

        {/* Multiple Route Polylines with Hover Effects */}
        {routes.map((route) => (
          <Polyline
            key={route.id}
            positions={route.coordinates || []}
            color={getRouteColor(route.safetyScore)}
            weight={getRouteWeight(route)}
            opacity={getRouteOpacity(route)}
            dashArray={getRouteDashArray(route)}
            eventHandlers={{
              click: () => handleRouteClick(route),
              mouseover: () => setHoveredRoute(route),
              mouseout: () => setHoveredRoute(null),
            }}
          >
            <Tooltip 
              permanent={false} 
              direction="top" 
              offset={[0, -10]}
              opacity={0.9}
              className="route-tooltip"
            >
              <div className="tooltip-content">
                <div className="tooltip-header">
                  <strong>{route.name}</strong>
                  <span className="safety-icon">{getSafetyIcon(route.safetyScore)}</span>
                </div>
                <div className="tooltip-details">
                  <div>⏱️ {route.duration_min} min</div>
                  <div>📏 {route.distance_km} km</div>
                  <div>🛡️ Safety: {route.safetyScore}/5</div>
                </div>
                {route.riskFactors && route.riskFactors.length > 0 && (
                  <div className="tooltip-risks">
                    <strong>Risks:</strong>
                    <ul>
                      {route.riskFactors.slice(0, 2).map((factor, index) => (
                        <li key={index}>• {factor}</li>
                      ))}
                      {route.riskFactors.length > 2 && (
                        <li>+{route.riskFactors.length - 2} more</li>
                      )}
                    </ul>
                  </div>
                )}
                <div className="tooltip-click">
                  <em>Click to select this route</em>
                </div>
              </div>
            </Tooltip>
          </Polyline>
        ))}

        {/* Start and end markers for all routes */}
        {routes.length > 0 && (
          <>
            <Marker position={routes[0].coordinates[0]} icon={startIcon}>
              <Popup>
                <div className="popup-content">
                  <strong>Start Point</strong>
                  <br />
                  📍 All routes start here
                </div>
              </Popup>
            </Marker>
            <Marker position={routes[0].coordinates[routes[0].coordinates.length - 1]} icon={endIcon}>
              <Popup>
                <div className="popup-content">
                  <strong>Destination</strong>
                  <br />
                  🎯 All routes end here
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {/* Selected route highlight */}
        {selectedRoute && (
          <Polyline
            positions={selectedRoute.coordinates || []}
            color={getRouteColor(selectedRoute.safetyScore)}
            weight={10}
            opacity={0.3}
          />
        )}
      </MapContainer>

      {/* Map Legend */}
      <div className="map-legend">
        <h4>Route Safety Legend</h4>
        <div className="legend-item">
          <div className="legend-color" style={{backgroundColor: '#10b981'}}></div>
          <span>Very Safe (4.5-5.0)</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{backgroundColor: '#3b82f6'}}></div>
          <span>Safe (3.5-4.4)</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{backgroundColor: '#f59e0b'}}></div>
          <span>Moderate (2.5-3.4)</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{backgroundColor: '#ef4444'}}></div>
          <span>Risky (Below 2.5)</span>
        </div>
      </div>
    </div>
  )
}

export default MapComponent